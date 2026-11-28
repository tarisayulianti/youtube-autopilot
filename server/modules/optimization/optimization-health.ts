/**
 * @file optimization-health.ts
 * @description System health auditing, diagnostic scoreboards, and execution profiles sanity logs.
 */

import { optDb, OptimizationMetrics } from "./optimization-db";

export interface OptimizationHealthStatus {
  active: boolean;
  score: number | null;
  globalPlatformScore: number | null;
  metrics: OptimizationMetrics;
  lastProfileTimestamp: string | null;
}

export class OptimizationHealth {
  /**
   * Evaluates overall health status for diagnostic health endpoints
   */
  public static getHealthDiagnostics(): OptimizationHealthStatus {
    const latestProfile = optDb.profiles[optDb.profiles.length - 1];
    // HONESTY (K4): no profile yet -> null timestamp (was "now", implying a
    // fresh profile existed). Scores are null until measured.
    const timestamp = latestProfile ? latestProfile.timestamp : null;

    return {
      active: true,
      score: optDb.metrics.optimizationScore,
      globalPlatformScore: optDb.metrics.globalPlatformScore,
      metrics: optDb.metrics,
      lastProfileTimestamp: timestamp,
    };
  }
}
