/**
 * @file metrics-engine.ts
 * @description Centralized Metrics Engine for platform observability.
 * Collects HTTP req/sec, API latencies, queue depths, worker load, scheduler latency,
 * render/upload/AI durations, CPU, RAM, disk, network, active/failed/retry jobs.
 *
 * HONESTY (K4): only values actually measured in-process are reported as numbers.
 * Anything with no live measurement source is `null` (unknown / not measured),
 * never a hardcoded plausible-looking constant. CPU/memory come from `os`.
 * Request/error counters start at 0 and only count requests recorded since boot
 * via recordRequest() (currently nothing calls it, so they stay 0 = no data recorded).
 */

import os from "os";

export interface SystemMetrics {
  timestamp: string;
  http: {
    requestsPerSec: number | null;
    totalRequests: number;
    errorRatePercentage: number;
    averageLatencyMs: number | null;
  };
  latency: {
    apiAvgMs: number | null;
    schedulerLatencyMs: number | null;
    queueWaitTimeMs: number | null;
  };
  queues: {
    activeJobs: number | null;
    queuedJobs: number | null;
    completedJobs: number | null;
    failedJobs: number;
    retryCount: number;
    queueDepth: number | null;
  };
  workers: {
    totalWorkers: number | null;
    activeWorkers: number | null;
    utilizationPercentage: number | null;
  };
  durations: {
    renderDurationAvgSec: number | null;
    uploadDurationAvgSec: number | null;
    aiGenerationDurationAvgSec: number | null;
  };
  systemResources: {
    cpuUsagePercentage: number | null;
    memoryUsagePercentage: number;
    memoryFreeMb: number;
    memoryTotalMb: number;
    diskUsagePercentage: number | null;
    networkThroughputMbps: number | null;
  };
}

class MetricsEngine {
  private static instance: MetricsEngine;
  private totalRequests = 0;
  private errorCount = 0;
  private activeJobsCount = 0;
  private failedJobsCount = 0;
  private retryCount = 0;

  private constructor() {}

  public static getInstance(): MetricsEngine {
    if (!MetricsEngine.instance) {
      MetricsEngine.instance = new MetricsEngine();
    }
    return MetricsEngine.instance;
  }

  public recordRequest(latencyMs: number, isError: boolean = false) {
    this.totalRequests++;
    if (isError) this.errorCount++;
  }

  public getMetrics(): SystemMetrics {
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const memUsagePct = Math.round((usedMem / totalMem) * 100);

    const cpus = os.cpus();
    const loadAvg = os.loadavg();
    // Real CPU load from os.loadavg(); null when it cannot be computed
    // (previously fell back to a fabricated 18.4%).
    const cpuPct: number | null =
      cpus.length > 0 && Number.isFinite(loadAvg[0])
        ? Math.min(99.9, Math.round((loadAvg[0] / cpus.length) * 100 * 10) / 10)
        : null;

    return {
      timestamp: new Date().toISOString(),
      http: {
        requestsPerSec: null, // no live req/sec sampler exists
        totalRequests: this.totalRequests,
        errorRatePercentage: Math.round((this.errorCount / Math.max(1, this.totalRequests)) * 1000) / 10,
        averageLatencyMs: null // no latency samples are recorded
      },
      latency: {
        apiAvgMs: null,
        schedulerLatencyMs: null,
        queueWaitTimeMs: null
      },
      queues: {
        activeJobs: null, // no live queue reader wired in
        queuedJobs: null,
        completedJobs: null,
        failedJobs: this.failedJobsCount,
        retryCount: this.retryCount,
        queueDepth: null
      },
      workers: {
        totalWorkers: null,
        activeWorkers: null,
        utilizationPercentage: null
      },
      durations: {
        renderDurationAvgSec: null, // no render timing is recorded
        uploadDurationAvgSec: null,
        aiGenerationDurationAvgSec: null
      },
      systemResources: {
        cpuUsagePercentage: cpuPct,
        memoryUsagePercentage: memUsagePct,
        memoryFreeMb: Math.round(freeMem / (1024 * 1024)),
        memoryTotalMb: Math.round(totalMem / (1024 * 1024)),
        diskUsagePercentage: null, // no disk probe exists
        networkThroughputMbps: null // no network probe exists
      }
    };
  }
}

export const metricsEngine = MetricsEngine.getInstance();
