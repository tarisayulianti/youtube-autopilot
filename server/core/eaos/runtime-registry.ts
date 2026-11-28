/**
 * @file runtime-registry.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Runtime Registry.
 * Holds active tracking records of all execution runtimes (daemons/background tasks) within the platform,
 * including operational health status, heartbeat timers, and version identifiers.
 *
 * @architecture Registry Component
 * @cohesion High - Strictly tracks and holds metadata for runtimes.
 * @coupling Low - Independent state-management module.
 */

export interface RuntimeRecord {
  id: string;
  name: string;
  status: 'idle' | 'running' | 'paused' | 'stopped' | 'failed';
  heartbeatIntervalMs: number;
  lastHeartbeat: Date;
  uptimeSeconds: number;
  owner: string;
  version: string;
  healthMetrics: {
    memoryUsageBytes?: number;
    cpuUsagePercent?: number;
    restartCount: number;
    errorCount: number;
    successCount: number;
    lastErrorMessage?: string;
  };
}

export class RuntimeRegistry {
  private static instance: RuntimeRegistry;
  private registry: Map<string, RuntimeRecord> = new Map();

  private constructor() {}

  public static getInstance(): RuntimeRegistry {
    if (!RuntimeRegistry.instance) {
      RuntimeRegistry.instance = new RuntimeRegistry();
    }
    return RuntimeRegistry.instance;
  }

  public register(record: Omit<RuntimeRecord, 'uptimeSeconds' | 'lastHeartbeat' | 'healthMetrics'> & { lastHeartbeat?: Date }): void {
    this.registry.set(record.id, {
      ...record,
      lastHeartbeat: record.lastHeartbeat || new Date(),
      uptimeSeconds: 0,
      healthMetrics: {
        restartCount: 0,
        errorCount: 0,
        successCount: 0,
      }
    });
  }

  public unregister(id: string): void {
    this.registry.delete(id);
  }

  public updateHeartbeat(id: string, metrics?: { memoryUsageBytes?: number; cpuUsagePercent?: number; errorInc?: boolean; successInc?: boolean; errorMessage?: string }): void {
    const record = this.registry.get(id);
    if (!record) {
      console.warn(`[RuntimeRegistry] Heartbeat received for unregistered runtime: ${id}`);
      return;
    }

    const now = new Date();
    const currentHeartbeat = record.lastHeartbeat;
    const diffMs = now.getTime() - currentHeartbeat.getTime();
    
    record.lastHeartbeat = now;
    record.uptimeSeconds += Math.max(0, Math.floor(diffMs / 1000));

    if (metrics) {
      if (metrics.memoryUsageBytes !== undefined) {
        record.healthMetrics.memoryUsageBytes = metrics.memoryUsageBytes;
      }
      if (metrics.cpuUsagePercent !== undefined && metrics.cpuUsagePercent !== null) {
        record.healthMetrics.cpuUsagePercent = metrics.cpuUsagePercent;
      }
      if (metrics.errorInc) {
        record.healthMetrics.errorCount++;
      }
      if (metrics.successInc) {
        record.healthMetrics.successCount++;
      }
      if (metrics.errorMessage) {
        record.healthMetrics.lastErrorMessage = metrics.errorMessage;
      }
    }
  }

  public updateRestartCount(id: string): void {
    const record = this.registry.get(id);
    if (record) {
      record.healthMetrics.restartCount++;
    }
  }

  public updateStatus(id: string, status: RuntimeRecord['status']): void {
    const record = this.registry.get(id);
    if (record) {
      record.status = status;
    }
  }

  public getRuntime(id: string): RuntimeRecord | undefined {
    const record = this.registry.get(id);
    return record ? { ...record } : undefined;
  }

  public listRuntimes(): RuntimeRecord[] {
    return Array.from(this.registry.values()).map(r => ({ ...r }));
  }

  public clear(): void {
    this.registry.clear();
  }
}
