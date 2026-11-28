/**
 * @file metrics-collector.ts
 * @description Metrics Collector for EAOS v2.
 * Polling agent harvesting system & application metrics (CPU, Memory, Network, Disk, Queue, Workflow, Agent, Database, Cache).
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on system resource harvesting, queue metrics, and database/cache performance observation.
 */

import { MetricsManager } from './metrics-manager';

export interface HarvestedSystemMetrics {
  // K4 — cpuUsagePct null pada sampel pertama (butuh baseline untuk
  // menghitung % dari process.cpuUsage()); memoryUsageMb nyata dari
  // process.memoryUsage().rss. Sisanya null: tidak ada sumber pengukuran
  // (network/disk/queue/workflow/agent/db-pool/cache) di proses ini.
  // DULU: semuanya karangan (CPU random 15–25, memori random 512–576,
  // network 1024/2048, diskIo 450, queue 12, workflows 8, agents 24,
  // dbPool 22.5, cacheHit 98.4).
  cpuUsagePct: number | null;
  memoryUsageMb: number;
  networkInKbps: number | null;
  networkOutKbps: number | null;
  diskIoOperations: number | null;
  activeQueueDepth: number | null;
  activeWorkflows: number | null;
  activeAgents: number | null;
  dbPoolUtilizationPct: number | null;
  cacheHitRatioPct: number | null;
  collectedAt: Date;
}

export class MetricsCollector {
  private static instance: MetricsCollector;
  private metricsManager = MetricsManager.getInstance();
  private lastCpuUsage: NodeJS.CpuUsage | null = null;
  private lastSampleAtMs: number | null = null;

  private constructor() {}

  public static getInstance(): MetricsCollector {
    if (!MetricsCollector.instance) {
      MetricsCollector.instance = new MetricsCollector();
    }
    return MetricsCollector.instance;
  }

  /**
   * Harvests real-time telemetry from runtime systems.
   * CPU % dihitung dari delta process.cpuUsage() terhadap waktu dinding
   * (butuh 2 sampel — sampel pertama menghasilkan null). Memori dari
   * process.memoryUsage().rss. Metrik lain null: tidak ada sumbernya.
   */
  public async harvestMetrics(): Promise<HarvestedSystemMetrics> {
    const nowMs = Date.now();
    const cpuUsage = process.cpuUsage();
    let cpuUsagePct: number | null = null;
    if (this.lastCpuUsage !== null && this.lastSampleAtMs !== null && nowMs > this.lastSampleAtMs) {
      const cpuDeltaMs = (cpuUsage.user - this.lastCpuUsage.user + (cpuUsage.system - this.lastCpuUsage.system)) / 1000;
      const elapsedMs = nowMs - this.lastSampleAtMs;
      cpuUsagePct = Math.round((cpuDeltaMs / elapsedMs) * 1000) / 10;
    }
    this.lastCpuUsage = cpuUsage;
    this.lastSampleAtMs = nowMs;

    const metrics: HarvestedSystemMetrics = {
      cpuUsagePct,
      memoryUsageMb: Math.round((process.memoryUsage().rss / (1024 * 1024)) * 10) / 10,
      networkInKbps: null,
      networkOutKbps: null,
      diskIoOperations: null,
      activeQueueDepth: null,
      activeWorkflows: null,
      activeAgents: null,
      dbPoolUtilizationPct: null,
      cacheHitRatioPct: null,
      collectedAt: new Date()
    };

    if (metrics.cpuUsagePct !== null) {
      await this.metricsManager.recordMetric('system_cpu_usage', metrics.cpuUsagePct);
    }
    await this.metricsManager.recordMetric('system_memory_usage', metrics.memoryUsageMb);

    return metrics;
  }
}
