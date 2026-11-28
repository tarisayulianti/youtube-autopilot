/**
 * @file optimization-simulator.ts
 * @description Simulates projected benefits, latency improvements, cost profiles, and risk tolerances for recommendation strategies.
 */

import { OptimizationRecommendation } from "./optimization-db";

export interface SimulationResult {
  recommendationId: string;
  expectedGainPercent: number | null;
  expectedRiskScore: number | null;
  expectedCostUsd: number | null;
  expectedLatencyReductionMs: number | null;
  expectedThroughputIncreasePercent: number | null;
  confidenceScore: number | null;
  approved: boolean;
}

export class OptimizationSimulator {
  /**
   * Performs an exhaustive tournament simulation on a proposal.
   *
   * HONESTY (K4): there is NO simulation model behind this — previously the
   * outputs were derived from string lengths (confidence 82 + seed%17,
   * risk/cost from seed, throughput = expected gain x1.1), so the
   * "simulation" always approved (confidence always >= 80) and the engine
   * applied recommendations on that basis. Until a real model exists this
   * returns unknown values and approved=false, so nothing is applied on
   * fabricated confidence. The feature (simulate/apply flow) is kept; only
   * the invented numbers are gone.
   */
  public static simulateRecommendation(rec: OptimizationRecommendation): SimulationResult {
    return {
      recommendationId: rec.id,
      expectedGainPercent: rec.expectedGainPercent,
      expectedRiskScore: null,
      expectedCostUsd: null,
      expectedLatencyReductionMs: rec.expectedLatencyReductionMs,
      expectedThroughputIncreasePercent: null,
      confidenceScore: null,
      approved: false,
    };
  }
}
