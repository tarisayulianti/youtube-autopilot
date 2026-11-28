/**
 * @file optimization-score.ts
 * @description Computes dynamic system optimization grades and calculates the Global Platform Score.
 *
 * HONESTY (K4): every score is `null` when its input was never measured
 * (previously all inputs were fabricated by the profiler, and
 * recoveryScore was a hardcoded 93). Efficiency is still computable: it
 * derives from the real CPU/RAM measured by the profiler. The overall
 * optimization score is null unless every component score is known;
 * the global platform score is null unless the overall score is known.
 */

import { optDb, OptimizationMetrics, PerformanceProfile } from "./optimization-db";

export class OptimizationScore {
  /**
   * Evaluates scores based on the latest performance profile parameters
   */
  public static computeScores(profile: PerformanceProfile): OptimizationMetrics {
    // 1. Efficiency Score: inverse of CPU/RAM load ratio (lower utilization yields slightly better overhead scores)
    const efficiency =
      profile.cpuUtilizationPercent === null || profile.ramUtilizationMb === null
        ? null
        : Math.max(50, Math.round(100 - (profile.cpuUtilizationPercent * 0.3) - (profile.ramUtilizationMb * 0.015)));

    // 2. Latency Score: evaluation of Gemini latency (baseline 1600ms = 90)
    const latencyScore =
      profile.geminiLatencyMs === null
        ? null
        : Math.max(40, Math.min(100, Math.round(90 - ((profile.geminiLatencyMs - 1600) * 0.02))));

    // 3. Resource Score: evaluates capacity balance (inverse of queue congestion)
    const resourceScore =
      profile.queueCongestionRatio === null
        ? null
        : Math.max(50, Math.round(95 - (profile.queueCongestionRatio * 120)));

    // 4. Execution Score: based on execution efficiency rating
    const executionScore =
      profile.executionEfficiencyScore === null ? null : Math.round(profile.executionEfficiencyScore);

    // 5. Throughput Score: evaluates workflows finished per second
    const throughputScore =
      profile.workflowThroughputTps === null
        ? null
        : Math.min(100, Math.round(80 + (profile.workflowThroughputTps * 1.5)));

    // 6. Stability Score: represents system resiliency
    const stabilityScore =
      profile.queueCongestionRatio === null
        ? null
        : Math.max(60, Math.round(100 - (profile.queueCongestionRatio * 40)));

    // 7. Recovery Score: represents system's fault recovery capability
    // (was a hardcoded 93 with no measurement behind it)
    const recoveryScore: number | null = null;

    // 8. Overall Optimization Score: weighted combination (only when all components are known)
    const optimizationScore =
      efficiency === null ||
      latencyScore === null ||
      resourceScore === null ||
      executionScore === null ||
      throughputScore === null ||
      stabilityScore === null
        ? null
        : Math.round(
            efficiency * 0.15 +
            latencyScore * 0.2 +
            resourceScore * 0.15 +
            executionScore * 0.15 +
            throughputScore * 0.15 +
            stabilityScore * 0.2
          );

    // 9. Global Platform Score: complete systemic aggregate
    const globalPlatformScore =
      optimizationScore === null || recoveryScore === null
        ? null
        : Math.round(optimizationScore * 0.8 + recoveryScore * 0.2);

    const metrics: OptimizationMetrics = {
      efficiencyScore: efficiency,
      latencyScore,
      resourceScore,
      executionScore,
      throughputScore,
      stabilityScore,
      recoveryScore,
      optimizationScore,
      globalPlatformScore,
    };

    // Sync database state
    optDb.metrics = metrics;

    return metrics;
  }
}
