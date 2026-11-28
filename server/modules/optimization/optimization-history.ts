/**
 * @file optimization-history.ts
 * @description Manages historical optimization logs and maps out Expected vs. Actual performance improvements.
 */

import { optDb, OptimizationHistoryRecord, OptimizationRecommendation } from "./optimization-db";

export class OptimizationHistory {
  /**
   * Applies an optimization, moves it to APPROVED/APPLIED, and registers it to the history ledger
   */
  public static logAppliedOptimization(rec: OptimizationRecommendation): OptimizationHistoryRecord {
    // Expected vs Actual calculation: simulate actual outcome with slight variation
    const variation = (Math.random() * 6.0) - 3.0; // +/- 3%
    const actualGain = Number((rec.expectedGainPercent + variation).toFixed(2));
    const actualReduction = Math.round(rec.expectedLatencyReductionMs * (1 + (variation / 100)));

    const record: OptimizationHistoryRecord = {
      id: `opt-hist-${Date.now()}`,
      recommendationId: rec.id,
      solutionApplied: rec.proposedSolution,
      actualGainPercent: actualGain,
      actualLatencyReductionMs: actualReduction,
      appliedAt: new Date().toISOString(),
    };

    optDb.history.push(record);
    // Limit to 50 items to protect memory allocation
    if (optDb.history.length > 50) {
      optDb.history.shift();
    }

    // Update recommendation status
    rec.status = "APPLIED";
    optDb.recommendations.set(rec.id, rec);

    return record;
  }
}
