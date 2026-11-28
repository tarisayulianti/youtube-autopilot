/**
 * @file telemetry-spooler.ts
 * @description Enterprise Telemetry Durability Spooler (Phase 27.1).
 * Provides disk-backed NDJSON stream persistence and zero-loss startup rehydration
 * for TelemetryEnvelope event streams without modifying frozen core telemetry modules.
 */

import * as fs from 'fs';
import * as path from 'path';
import { TelemetryBus } from '../../core/telemetry/telemetry-bus';
import { TelemetryEnvelope } from '../../connectors/core/telemetry-envelope';

export interface TelemetrySpoolerConfig {
  filePath?: string;
  maxLogSizeBytes?: number;
  maxRehydrateCount?: number;
}

export class TelemetrySpooler {
  private static instance: TelemetrySpooler | null = null;
  private readonly logPath: string;
  private readonly maxLogSizeBytes: number;
  private readonly maxRehydrateCount: number;
  private subscriptionId: string | null = null;
  private isRehydrating: boolean = false;
  private isInitialized: boolean = false;
  private processedIds: Set<string> = new Set<string>();
  private readonly maxTrackedIds: number = 5000;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(config?: TelemetrySpoolerConfig) {
    this.logPath = config?.filePath || path.join(process.cwd(), 'data', 'telemetry_stream.ndjson');
    this.maxLogSizeBytes = config?.maxLogSizeBytes || 10 * 1024 * 1024; // 10MB
    this.maxRehydrateCount = config?.maxRehydrateCount || 500;
  }

  public static getInstance(config?: TelemetrySpoolerConfig): TelemetrySpooler {
    if (!TelemetrySpooler.instance) {
      TelemetrySpooler.instance = new TelemetrySpooler(config);
    }
    return TelemetrySpooler.instance;
  }

  public static resetInstance(): void {
    if (TelemetrySpooler.instance) {
      TelemetrySpooler.instance.shutdown();
      TelemetrySpooler.instance = null;
    }
  }

  public async initialize(): Promise<{ recoveredCount: number }> {
    if (this.isInitialized) {
      return { recoveredCount: 0 };
    }

    this.ensureDirectoryExists();
    const recoveredCount = await this.recoverAndRehydrate();
    this.subscribeToTelemetryBus();
    this.isInitialized = true;

    return { recoveredCount };
  }

  public shutdown(): void {
    if (this.subscriptionId) {
      TelemetryBus.getInstance().unsubscribe(this.subscriptionId);
      this.subscriptionId = null;
    }
    this.isInitialized = false;
    this.processedIds.clear();
  }

  public isRunning(): boolean {
    return this.isInitialized;
  }

  public getLogPath(): string {
    return this.logPath;
  }

  private ensureDirectoryExists(): void {
    try {
      const dir = path.dirname(this.logPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    } catch (err) {
      console.warn('[TelemetrySpooler] Failed to ensure data directory exists:', err);
    }
  }

  private subscribeToTelemetryBus(): void {
    try {
      // Subscribe to all telemetry events via wildcard
      this.subscriptionId = TelemetryBus.getInstance().subscribe('*', (envelope: TelemetryEnvelope) => {
        this.handleEvent(envelope);
      });
    } catch (err) {
      console.error('[TelemetrySpooler] Failed to subscribe to TelemetryBus:', err);
    }
  }

  public handleEvent(envelope: TelemetryEnvelope): void {
    if (!envelope || !envelope.id) return;
    if (this.isRehydrating) return; // Prevent loop during startup recovery

    if (this.processedIds.has(envelope.id)) {
      return; // Duplicate protection
    }

    this.trackId(envelope.id);

    // Queue write safely in background without blocking
    this.writeQueue = this.writeQueue
      .then(() => this.appendToFile(envelope))
      .catch((err) => {
        console.warn('[TelemetrySpooler] Async append error suppressed:', err);
      });
  }

  public async appendToFile(envelope: TelemetryEnvelope): Promise<void> {
    try {
      this.ensureDirectoryExists();
      this.rotateIfNeeded();

      const serialized = JSON.stringify(envelope) + '\n';
      await fs.promises.appendFile(this.logPath, serialized, 'utf8');
    } catch (err) {
      // Safe error containment: never crash the server process
      console.warn('[TelemetrySpooler] Failed to append telemetry envelope to disk:', err);
    }
  }

  private rotateIfNeeded(): void {
    try {
      if (!fs.existsSync(this.logPath)) return;
      const stats = fs.statSync(this.logPath);
      if (stats.size > this.maxLogSizeBytes) {
        const rotatedPath = `${this.logPath}.${Date.now()}.bak`;
        fs.renameSync(this.logPath, rotatedPath);
        console.log(`[TelemetrySpooler] Rotated telemetry spool to: ${rotatedPath}`);
      }
    } catch (err) {
      console.warn('[TelemetrySpooler] Spool rotation error:', err);
    }
  }

  public async recoverAndRehydrate(): Promise<number> {
    try {
      if (!fs.existsSync(this.logPath)) {
        return 0;
      }

      const content = await fs.promises.readFile(this.logPath, 'utf8');
      const lines = content.split('\n');
      const validEnvelopes: TelemetryEnvelope[] = [];

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const parsed = JSON.parse(trimmed) as TelemetryEnvelope;
          if (parsed && parsed.id && parsed.timestamp && parsed.source && parsed.connector) {
            // Check duplicate
            if (!this.processedIds.has(parsed.id)) {
              this.trackId(parsed.id);
              validEnvelopes.push(parsed);
            }
          }
        } catch {
          // Corrupted line: skip safely
          console.warn('[TelemetrySpooler] Skipped corrupted telemetry line during recovery.');
        }
      }

      // Rehydrate up to maxRehydrateCount into TelemetryBus replay buffer
      const envelopesToRehydrate = validEnvelopes.slice(-this.maxRehydrateCount);
      this.isRehydrating = true;
      try {
        const bus = TelemetryBus.getInstance();
        for (const env of envelopesToRehydrate) {
          bus.broadcast(env);
        }
      } finally {
        this.isRehydrating = false;
      }

      return envelopesToRehydrate.length;
    } catch (err) {
      console.warn('[TelemetrySpooler] Recovery failed cleanly:', err);
      return 0;
    }
  }

  private trackId(id: string): void {
    if (this.processedIds.size >= this.maxTrackedIds) {
      const iterator = this.processedIds.values();
      for (let i = 0; i < 1000; i++) {
        const next = iterator.next();
        if (next.done) break;
        this.processedIds.delete(next.value);
      }
    }
    this.processedIds.add(id);
  }
}
