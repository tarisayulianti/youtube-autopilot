/**
 * @file execution-health.ts
 * @description Outlines system performance scoreboards, active metrics reporting, and sanity health indicators.
 */

import { execDb, ExecutionMetrics } from "./execution-db";

export interface ExecutionHealthStatus {
  isHealthy: boolean;
  score: number;
  healthPercentage: number;
  activeThreads: number;
  metrics: ExecutionMetrics;
  timestamp: string;
}

export class ExecutionHealth {
  public static fetchHealthDiagnostics(): ExecutionHealthStatus {
    const runningJobsCount = Array.from(execDb.sessions.values()).filter((s) => s.state === "RUNNING").length;
    const isEngineActive = execDb.metrics.executionHealth > 65;

    return {
      isHealthy: isEngineActive,
      score: execDb.metrics.executionScore,
      healthPercentage: execDb.metrics.executionHealth,
      activeThreads: runningJobsCount,
      metrics: execDb.metrics,
      timestamp: new Date().toISOString(),
    };
  }
}
