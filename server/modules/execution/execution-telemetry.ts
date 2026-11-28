/**
 * @file execution-telemetry.ts
 * @description Ingests resource consumption signals (CPU, RAM, Token Outlays) to build telemetry metrics.
 */

import { execDb } from "./execution-db";
import { ExecutionBalancer } from "./execution-balancer";

export class ExecutionTelemetry {
  /**
   * Samples live CPU, Memory, and token counts to synchronize database metrics
   */
  public static gatherResourceTelemetry() {
    const balancerLoads = ExecutionBalancer.balanceSystemLoad();
    
    // HONESTY (Worker 8): total token AI dulu ditambah acak 20-100 tiap
    // pengumpulan telemetri tanpa pemakaian nyata. Token hanya bertambah
    // bila ada pemakaian AI yang tercatat; di sini tidak ditambah.
    execDb.metrics.cpuCostPercent = balancerLoads.cpu;
    execDb.metrics.memoryCostMb = balancerLoads.memory;

    // Recalculate dynamic execution scores
    const activeSessions = Array.from(execDb.sessions.values());
    const failedCount = activeSessions.filter((s) => s.state === "FAILED").length;
    const completedCount = activeSessions.filter((s) => s.state === "COMPLETED").length;
    const totalCount = activeSessions.length;

    if (totalCount > 0) {
      const completionRatio = completedCount / totalCount;
      const calculatedHealth = Math.round(100 - (failedCount * 12));
      execDb.metrics.executionHealth = Math.min(Math.max(calculatedHealth, 50), 100);
      execDb.metrics.executionScore = Math.round(90 + (completionRatio * 10) - (failedCount * 5));
    }
  }
}
