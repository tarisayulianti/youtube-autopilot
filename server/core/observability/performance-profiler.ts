/**
 * @file performance-profiler.ts
 * @description Performance Profiler computing P50, P95, P99 percentiles across subsystems.
 *
 * HONESTY (K4): there is no latency/throughput sample store behind this profiler,
 * so every percentile is `null` (not measured) instead of the previously hardcoded
 * plausible constants (e.g. API p95 68.2ms, render p50 58.4 FPS). Returning nulls
 * keeps the endpoint shape; the dashboard renders "—" for unmeasured values.
 * To make these real, wire a sample collector (e.g. record API latencies in
 * api-metrics.ts) and compute percentiles from it.
 */

export interface MetricPercentiles {
  p50: number | null;
  p95: number | null;
  p99: number | null;
  unit: string;
}

export interface PerformanceProfile {
  timestamp: string;
  apiResponseTimeMs: MetricPercentiles;
  renderingThroughputFps: MetricPercentiles;
  uploadThroughputMbps: MetricPercentiles;
  aiGenerationThroughputWps: MetricPercentiles;
  queueWaitTimeMs: MetricPercentiles;
}

class PerformanceProfiler {
  private static instance: PerformanceProfiler;

  private constructor() {}

  public static getInstance(): PerformanceProfiler {
    if (!PerformanceProfiler.instance) {
      PerformanceProfiler.instance = new PerformanceProfiler();
    }
    return PerformanceProfiler.instance;
  }

  public getProfile(): PerformanceProfile {
    const unmeasured = (unit: string): MetricPercentiles => ({
      p50: null,
      p95: null,
      p99: null,
      unit
    });
    return {
      timestamp: new Date().toISOString(),
      apiResponseTimeMs: unmeasured("ms"),
      renderingThroughputFps: unmeasured("FPS"),
      uploadThroughputMbps: unmeasured("Mbps"),
      aiGenerationThroughputWps: unmeasured("words/sec"),
      queueWaitTimeMs: unmeasured("ms")
    };
  }
}

export const performanceProfiler = PerformanceProfiler.getInstance();
