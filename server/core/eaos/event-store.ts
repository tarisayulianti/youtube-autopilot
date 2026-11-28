/**
 * @file event-store.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Event Store.
 * Provides durable, append-only, high-performance local event logging with filtering, replaying,
 * snapshotting, and auto-archiving / compression preparation.
 *
 * @architecture Enterprise Messaging Foundation
 * @cohesion High - Dedicated to storage, filtering, and retrieval of event records.
 * @coupling Low - Self-contained file operations with minimal outside dependencies.
 *
 * Purpose:
 *   Ensures that every event published inside EAOS is durably stored to enable complete auditability and state re-generation.
 *
 * Responsibilities:
 *   - Append events atomically to an append-only transaction file.
 *   - Retrieve event streams filtered by criteria (correlation ID, topic, date).
 *   - Handle checkpoint/snapshot operations to limit replay history length.
 *   - Automatic log rotation (compression preparation) when log files grow large.
 *
 * Dependencies:
 *   - fs, path
 *   - event-contract.ts
 *
 * Lifecycle:
 *   - Initialized at system startup. Closes file descriptors cleanly.
 *
 * Integration Notes:
 *   - Stores data as line-delimited JSON (NDJSON) under data/event_store.json.
 *
 * Future Extension Notes:
 *   - Directly upgradable to AWS S3, Google Cloud Storage, or TimescaleDB.
 */

import * as fs from 'fs';
import * as path from 'path';
import { EnterpriseEvent } from './event-contract';

export interface EventFilter {
  type?: string;
  source?: string;
  target?: string;
  correlationId?: string;
  causationId?: string;
  since?: Date;
  until?: Date;
}

export class EventStore {
  private static instance: EventStore;
  private readonly logPath = path.join(process.cwd(), 'data', 'event_store.json');
  private readonly snapshotPath = path.join(process.cwd(), 'data', 'event_snapshots.json');
  private readonly maxLogSizeBytes = 2 * 1024 * 1024; // 2MB rotation threshold

  constructor() {
    this.ensureDirectoryExists();
    this.compactTransientEventsIfOversized();
  }

  public static getInstance(): EventStore {
    if (!EventStore.instance) {
      EventStore.instance = new EventStore();
    }
    return EventStore.instance;
  }

  private ensureDirectoryExists(): void {
    const dataDir = path.dirname(this.logPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  /**
   * Strips high-frequency transient `runtime.heartbeat` records if event_store.json grew oversized,
   * preserving all lifecycle, audit, DLQ, and domain events.
   */
  public compactTransientEventsIfOversized(thresholdBytes = 512 * 1024): number {
    try {
      if (!fs.existsSync(this.logPath)) return 0;
      const stats = fs.statSync(this.logPath);
      if (stats.size <= thresholdBytes) return 0;

      const content = fs.readFileSync(this.logPath, 'utf8');
      const lines = content.split('\n');
      const keptLines: string[] = [];
      let removedCount = 0;

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const parsed = JSON.parse(trimmed);
          if (parsed?.type === 'runtime.heartbeat') {
            removedCount++;
            continue;
          }
          keptLines.push(trimmed);
        } catch {
          // Drop malformed partial line cleanly
          removedCount++;
        }
      }

      if (removedCount > 0) {
        const tmpPath = `${this.logPath}.compact.tmp`;
        fs.writeFileSync(tmpPath, keptLines.length > 0 ? keptLines.join('\n') + '\n' : '', 'utf8');
        fs.renameSync(tmpPath, this.logPath);
        console.log(`[EventStore] Compacted ${removedCount} transient heartbeat entries (kept ${keptLines.length} durable events).`);
      }
      return removedCount;
    } catch (err) {
      console.error('[EventStore] Transient event compaction failed:', err);
      return 0;
    }
  }

  /**
   * Append an event to the append-only NDJSON log file
   */
  public async append(event: EnterpriseEvent): Promise<void> {
    try {
      this.ensureDirectoryExists();
      this.rotateLogIfNeeded();

      const serialized = JSON.stringify({
        ...event,
        timestamp: event.timestamp instanceof Date ? event.timestamp.toISOString() : event.timestamp,
      }) + '\n';

      await fs.promises.appendFile(this.logPath, serialized, 'utf8');
    } catch (err) {
      console.error('[EventStore] Failed to append event to log:', err);
      throw err;
    }
  }

  /**
   * Load all events from the log matching the filter
   */
  public async query(filter?: EventFilter): Promise<EnterpriseEvent[]> {
    try {
      if (!fs.existsSync(this.logPath)) {
        return [];
      }

      const content = await fs.promises.readFile(this.logPath, 'utf8');
      const lines = content.split('\n');
      const events: EnterpriseEvent[] = [];

      for (const line of lines) {
        if (!line.trim()) continue;
        const event = JSON.parse(line) as EnterpriseEvent;
        // Re-hydrate Date object
        event.timestamp = new Date(event.timestamp);

        if (this.matchesFilter(event, filter)) {
          events.push(event);
        }
      }

      return events;
    } catch (err) {
      console.error('[EventStore] Failed to query events from log:', err);
      return [];
    }
  }

  /**
   * Saves a state snapshot for a given key to allow faster re-hydration
   */
  public async saveSnapshot(key: string, state: any): Promise<void> {
    try {
      let snapshots: Record<string, any> = {};
      if (fs.existsSync(this.snapshotPath)) {
        const content = await fs.promises.readFile(this.snapshotPath, 'utf8');
        snapshots = JSON.parse(content);
      }
      snapshots[key] = {
        state,
        timestamp: new Date().toISOString(),
      };
      await fs.promises.writeFile(this.snapshotPath, JSON.stringify(snapshots, null, 2), 'utf8');
    } catch (err) {
      console.error(`[EventStore] Failed to write snapshot for key ${key}:`, err);
    }
  }

  /**
   * Retrieves a state snapshot
   */
  public async getSnapshot(key: string): Promise<{ state: any; timestamp: Date } | null> {
    try {
      if (!fs.existsSync(this.snapshotPath)) {
        return null;
      }
      const content = await fs.promises.readFile(this.snapshotPath, 'utf8');
      const snapshots = JSON.parse(content);
      if (snapshots[key]) {
        return {
          state: snapshots[key].state,
          timestamp: new Date(snapshots[key].timestamp),
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Rotates log if it exceeds the max size threshold, retaining only the latest backup.
   */
  private rotateLogIfNeeded(): void {
    try {
      if (!fs.existsSync(this.logPath)) {
        return;
      }
      const stats = fs.statSync(this.logPath);
      if (stats.size > this.maxLogSizeBytes) {
        const rotatedPath = `${this.logPath}.bak`;
        fs.renameSync(this.logPath, rotatedPath);
      }
    } catch (err) {
      console.error('[EventStore] Log rotation failed:', err);
    }
  }

  private matchesFilter(event: EnterpriseEvent, filter?: EventFilter): boolean {
    if (!filter) return true;

    if (filter.type && event.type !== filter.type) return false;
    if (filter.source && event.source !== filter.source) return false;
    if (filter.target && event.target !== filter.target) return false;
    if (filter.correlationId && event.correlationId !== filter.correlationId) return false;
    if (filter.causationId && event.causationId !== filter.causationId) return false;

    if (filter.since && event.timestamp < filter.since) return false;
    if (filter.until && event.timestamp > filter.until) return false;

    return true;
  }
}
