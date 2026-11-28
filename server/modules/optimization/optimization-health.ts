/**
 * @file optimization-health.ts
 * @description System health auditing, diagnostic scoreboards, and execution profiles sanity logs.
 */

import { optDb, OptimizationMetrics } from "./optimization-db";

export interface OptimizationHealthStatus {
  active: boolean;
  score: number;
  globalPlatformScore: number;
  metrics: OptimizationMetrics;
  lastProfileTimestamp: string;
}

export class OptimizationHealth {
  /**
   * Evaluates overall health status for diagnostic health endpoints
   */
  public static getHealthDiagnostics(): OptimizationHealthStatus {
    const latestProfile = optDb.profiles[optDb.profiles.length - 1];
    const timestamp = latestProfile ? latestProfile.timestamp : new Date().toISOString();

    return {
      active: true,
      score: optDb.metrics.optimizationScore,
      globalPlatformScore: optDb.metrics.globalPlatformScore,
      metrics: optDb.metrics,
      lastProfileTimestamp: timestamp,
    };
  }
}
