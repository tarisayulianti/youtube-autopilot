/**
 * @file persistent-state.ts
 * 
 * PURPOSE:
 * Implements the atomic, crash-safe, and lock-protected persistent state layer for EAOS v2.
 * Serves as the high-integrity local file store wrapper with automated rollback and recovery support.
 * 
 * RESPONSIBILITIES:
 * - Load, save, and update specialized JSON files atomically.
 * - Manage file-level concurrency locks via persistent lock-file markers.
 * - Provide transactional write guarantees (Dual-Write & Rename) with automated recovery/rollback from `.bak` assets.
 * - Backup and restore historic states to support SRE disaster recovery targets.
 * 
 * LIFECYCLE:
 * Initialized during kernel boot procedures. Bound to file system lifecycle.
 * 
 * DEPENDENCIES:
 * - StateSerializer for checksums and schema integrity.
 * - Native Node 'fs' and 'path' modules.
 * 
 * FUTURE EXTENSION NOTES:
 * - Can swap file system operations directly with Google Cloud Firestore or PostgreSQL transactions without modifying consumers.
 */

import fs from 'fs';
import path from 'path';
import { StateSerializer } from './state-serializer';

const DATA_DIR = path.join(process.cwd(), 'data');

export class PersistentState {
  private static instance: PersistentState;
  private serializer = StateSerializer.getInstance();
  private activeLocks: Set<string> = new Set();

  private constructor() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  public static getInstance(): PersistentState {
    if (!PersistentState.instance) {
      PersistentState.instance = new PersistentState();
    }
    return PersistentState.instance;
  }

  private getFilePath(key: string): string {
    return path.join(DATA_DIR, `${key}_state.json`);
  }

  private getLockFilePath(key: string): string {
    return path.join(DATA_DIR, `.lock.${key}`);
  }

  private getBackupFilePath(key: string): string {
    return path.join(DATA_DIR, `${key}_state.json.bak`);
  }

  private getTempFilePath(key: string): string {
    return path.join(DATA_DIR, `${key}_state.json.tmp`);
  }

  /**
   * Acquire a persistent file-level lock
   */
  public async lock(key: string, timeoutMs = 10000): Promise<void> {
    const lockFile = this.getLockFilePath(key);
    const start = Date.now();

    while (true) {
      try {
        // 'wx' flag throws if the file already exists (atomic file-level lock)
        await fs.promises.writeFile(lockFile, process.pid.toString(), { flag: 'wx' });
        this.activeLocks.add(key);
        return;
      } catch (err: any) {
        if (err.code !== 'EEXIST') {
          throw err;
        }
        if (Date.now() - start > timeoutMs) {
          throw new Error(`[PersistentState] Lock acquisition timeout for state key '${key}'`);
        }
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    }
  }

  /**
   * Release a persistent file-level lock
   */
  public async unlock(key: string): Promise<void> {
    const lockFile = this.getLockFilePath(key);
    try {
      if (fs.existsSync(lockFile)) {
        await fs.promises.unlink(lockFile);
      }
    } catch (err) {
      console.warn(`[PersistentState] Failed to delete lock file: ${lockFile}`, err);
    } finally {
      this.activeLocks.delete(key);
    }
  }

  /**
   * Loads state from file under concurrency read guarantees
   */
  public async load<T>(key: string, version = '1.0.0', validator?: (data: any) => boolean): Promise<T | null> {
    const filePath = this.getFilePath(key);
    if (!fs.existsSync(filePath)) {
      return null;
    }

    try {
      const raw = await fs.promises.readFile(filePath, 'utf-8');
      return this.serializer.deserialize<T>(raw, version, validator);
    } catch (err: any) {
      console.error(`[PersistentState] Failed to load state for key '${key}':`, err);
      // Attempt recovery from backup
      const backupPath = this.getBackupFilePath(key);
      if (fs.existsSync(backupPath)) {
        console.warn(`[PersistentState] Attempting disaster recovery from backup file for key '${key}'...`);
        try {
          const rawBak = await fs.promises.readFile(backupPath, 'utf-8');
          const restored = this.serializer.deserialize<T>(rawBak, version, validator);
          // Restore the main file
          await fs.promises.copyFile(backupPath, filePath);
          console.log(`[PersistentState] Disaster recovery successfully restored state for '${key}'.`);
          return restored;
        } catch (bakErr) {
          console.error(`[PersistentState] Disaster recovery failed for key '${key}':`, bakErr);
          throw new Error(`[PersistentState] State for key '${key}' is totally corrupted and backup is unrecoverable.`);
        }
      }
      throw err;
    }
  }

  /**
   * Saves state atomically with rollback capabilities
   */
  public async save<T>(key: string, data: T, version = '1.0.0'): Promise<void> {
    const filePath = this.getFilePath(key);
    const tempPath = this.getTempFilePath(key);
    const backupPath = this.getBackupFilePath(key);

    const hasLock = this.activeLocks.has(key);
    if (!hasLock) {
      await this.lock(key);
    }

    try {
      // 1. Create backup of current file if it exists
      if (fs.existsSync(filePath)) {
        await fs.promises.copyFile(filePath, backupPath);
      }

      // 2. Serialize and write to temporary file (Dual-Write)
      const serialized = this.serializer.serialize(data, version);
      await fs.promises.writeFile(tempPath, serialized, 'utf-8');

      // 3. Verify written temporary file is structurally sound and matches checksum
      const tempRaw = await fs.promises.readFile(tempPath, 'utf-8');
      this.serializer.deserialize(tempRaw, version);

      // 4. Atomically replace main file with the verified temp file
      await fs.promises.rename(tempPath, filePath);
    } catch (err) {
      console.error(`[PersistentState] Saving failed for key '${key}'. Triggering automatic rollback procedure...`, err);
      // Rollback: Restore from backup if it existed prior to the failed save operation
      if (fs.existsSync(backupPath)) {
        try {
          await fs.promises.copyFile(backupPath, filePath);
          console.log(`[PersistentState] Rollback completed successfully. State for '${key}' is intact.`);
        } catch (rollbackErr) {
          console.error(`[PersistentState] Critical rollback failure for key '${key}':`, rollbackErr);
        }
      }
      throw err;
    } finally {
      if (!hasLock) {
        await this.unlock(key);
      }
    }
  }

  /**
   * Updates state atomically using an updater callback function
   */
  public async update<T>(key: string, updater: (data: T | null) => T, version = '1.0.0'): Promise<void> {
    await this.lock(key);
    try {
      const current = await this.load<T>(key, version);
      const updated = updater(current);
      await this.save(key, updated, version);
    } finally {
      await this.unlock(key);
    }
  }

  /**
   * Executes a transaction callback over the specified state key
   */
  public async transaction<T, R>(key: string, fn: (data: T | null) => Promise<{ updatedState: T; result: R }>, version = '1.0.0'): Promise<R> {
    await this.lock(key);
    try {
      const current = await this.load<T>(key, version);
      const { updatedState, result } = await fn(current);
      await this.save(key, updatedState, version);
      return result;
    } finally {
      await this.unlock(key);
    }
  }

  /**
   * Manual backup triggers to distinct archive assets
   */
  public async backup(key: string): Promise<string> {
    const filePath = this.getFilePath(key);
    if (!fs.existsSync(filePath)) {
      throw new Error(`[PersistentState] No existing state file to backup for key '${key}'`);
    }

    const archiveDir = path.join(DATA_DIR, 'archives');
    if (!fs.existsSync(archiveDir)) {
      fs.mkdirSync(archiveDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const archivePath = path.join(archiveDir, `${key}_state_${timestamp}.json`);
    await fs.promises.copyFile(filePath, archivePath);
    return archivePath;
  }

  /**
   * Restores state from a manual backup path
   */
  public async restore(key: string, backupPath: string): Promise<void> {
    if (!fs.existsSync(backupPath)) {
      throw new Error(`[PersistentState] Backup path not found: ${backupPath}`);
    }

    const filePath = this.getFilePath(key);
    await this.lock(key);
    try {
      await fs.promises.copyFile(backupPath, filePath);
    } finally {
      await this.unlock(key);
    }
  }
}
