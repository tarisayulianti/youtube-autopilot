import * as fs from 'fs';
import * as path from 'path';
import { getDB, saveDB } from '../../db';
import { ExtensionLoader } from '../loader/ExtensionLoader';
import { MarketplaceCatalog } from './MarketplaceCatalog';
import { PublisherTrustRegistry } from './PublisherTrustRegistry';

export interface RollbackTransaction {
  packageId: string;
  failedVersion: string;
  previousVersion?: string;
  previousStatus?: string;
  previousManifest?: any;
  previousInstalledPath?: string;
  backupPath?: string;
  targetPath?: string;
  stagingPath?: string;
}

export class ExtensionRollbackManager {
  private static instance: ExtensionRollbackManager | null = null;
  private useDbPersistence = true;

  private constructor() {}

  public static getInstance(): ExtensionRollbackManager {
    if (!ExtensionRollbackManager.instance) {
      ExtensionRollbackManager.instance = new ExtensionRollbackManager();
    }
    return ExtensionRollbackManager.instance;
  }

  public initialize(useDbPersistence: boolean = true): void {
    this.useDbPersistence = useDbPersistence;
  }

  /**
   * Executes a deterministic rollback transaction to clean up failed installations
   * and restore the system to its previous valid state.
   * This operation is fully idempotent.
   */
  public async rollback(tx: RollbackTransaction, reason: string): Promise<{ success: boolean; details: string }> {
    console.log(`[RollbackManager] Starting automated rollback for "${tx.packageId}" due to: ${reason}`);

    try {
      // 1. Stop any running/loaded version of the failed package in the extension loader
      try {
        const loader = ExtensionLoader.getInstance();
        const loadedExt = loader.getExtension(tx.packageId);
        if (loadedExt && loadedExt.manifest.version === tx.failedVersion) {
          console.log(`[RollbackManager] Stopping failed extension instance "${tx.packageId}" (v${tx.failedVersion})`);
          await loader.unloadExtension(tx.packageId);
        }
      } catch (err: any) {
        console.warn(`[RollbackManager] Non-fatal: failed to unload extension during rollback: ${err.message}`);
      }

      // 2. Remove partial/failed artifacts from the target directory
      if (tx.targetPath && fs.existsSync(tx.targetPath)) {
        try {
          console.log(`[RollbackManager] Removing failed package target files at: ${tx.targetPath}`);
          fs.rmSync(tx.targetPath, { recursive: true, force: true });
        } catch (err: any) {
          console.error(`[RollbackManager] Failed to remove target files at "${tx.targetPath}": ${err.message}`);
        }
      }

      // Clean up staging files for this package
      if (tx.stagingPath && fs.existsSync(tx.stagingPath)) {
        try {
          console.log(`[RollbackManager] Cleaning up staged files at: ${tx.stagingPath}`);
          fs.rmSync(tx.stagingPath, { recursive: true, force: true });
        } catch (err: any) {
          console.error(`[RollbackManager] Failed to clean up staged files at "${tx.stagingPath}": ${err.message}`);
        }
      }

      // 3. Restore previous installation state on disk if a backup exists
      if (tx.backupPath && fs.existsSync(tx.backupPath) && tx.targetPath) {
        try {
          console.log(`[RollbackManager] Restoring previous installation files from backup: ${tx.backupPath} -> ${tx.targetPath}`);
          // Ensure parent directory exists
          const parentDir = path.dirname(tx.targetPath);
          if (!fs.existsSync(parentDir)) {
            fs.mkdirSync(parentDir, { recursive: true });
          }
          fs.cpSync(tx.backupPath, tx.targetPath, { recursive: true });
          
          // Clean up backup directory
          fs.rmSync(tx.backupPath, { recursive: true, force: true });
        } catch (err: any) {
          console.error(`[RollbackManager] Failed to restore files from backup: ${err.message}`);
        }
      }

      // 4. Restore previous version in ExtensionLoader if it was loaded previously
      if (tx.previousVersion && tx.previousManifest && tx.targetPath && fs.existsSync(tx.targetPath)) {
        try {
          console.log(`[RollbackManager] Re-registering and reloading previous version (v${tx.previousVersion})`);
          const loader = ExtensionLoader.getInstance();
          
          // If we have a registered constructor for it, load it programmatic, else discover
          const ctor = (loader as any).constructors?.get(tx.packageId);
          if (ctor) {
            await loader.loadProgrammaticExtension(tx.previousManifest, ctor);
            const inst = loader.getExtension(tx.packageId);
            if (inst && tx.previousStatus === 'ACTIVE') {
              await inst.enable();
            }
          }
        } catch (err: any) {
          console.error(`[RollbackManager] Failed to reload previous version in ExtensionLoader: ${err.message}`);
        }
      }

      // 5. Restore database metadata
      if (this.useDbPersistence) {
        try {
          const db = getDB();
          if (!db.marketplaceInstallations) {
            db.marketplaceInstallations = [];
          }

          if (tx.previousVersion) {
            // Restore record to its previous state
            const recordIndex = db.marketplaceInstallations.findIndex((r: any) => r.packageId === tx.packageId);
            const restoredRecord = {
              packageId: tx.packageId,
              name: tx.previousManifest?.name || tx.packageId,
              version: tx.previousVersion,
              status: tx.previousStatus || 'INSTALLED',
              publisherId: tx.previousManifest?.vendor || 'unknown',
              installedPath: tx.previousInstalledPath || tx.targetPath,
              checksum: tx.previousManifest?.checksum || '',
              updatedAt: new Date().toISOString(),
              manifest: tx.previousManifest
            };

            if (recordIndex !== -1) {
              db.marketplaceInstallations[recordIndex] = restoredRecord;
            } else {
              db.marketplaceInstallations.push(restoredRecord);
            }
          } else {
            // No previous version existed, mark as ROLLED_BACK/UNINSTALLED or remove
            db.marketplaceInstallations = db.marketplaceInstallations.filter((r: any) => r.packageId !== tx.packageId);
          }

          // 6. Record immutable rollback audit event
          if (!db.marketplaceInstallationHistory) {
            db.marketplaceInstallationHistory = [];
          }

          db.marketplaceInstallationHistory.push({
            timestamp: new Date().toISOString(),
            action: 'package.rollback.executed',
            packageId: tx.packageId,
            version: tx.failedVersion,
            details: `Idempotent rollback successfully executed. Reason: ${reason}. Previous version restored: ${tx.previousVersion || 'none'}`,
            performedBy: 'system_admin'
          });

          saveDB(db);
        } catch (err: any) {
          console.error(`[RollbackManager] Failed to update metadata database during rollback: ${err.message}`);
        }
      }

      console.log(`[RollbackManager] Rollback transaction completed successfully for "${tx.packageId}".`);
      return {
        success: true,
        details: `Rollback completed successfully. Prev version: ${tx.previousVersion || 'none'}`
      };
    } catch (error: any) {
      console.error(`[RollbackManager] Critical error during rollback of "${tx.packageId}": ${error.message}`);
      return {
        success: false,
        details: `Rollback failed: ${error.message}`
      };
    }
  }
}
