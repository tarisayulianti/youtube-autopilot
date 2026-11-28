/**
 * @file evolution-score.ts
 * @description Computes comprehensive evolution fitness scores, KPI returns, and risk-adjusted index performance.
 */

import { EvolutionSimulation } from "./evolution-db";

export class EvolutionScoreService {
  /**
   * Calculates overall fitness index on a scale of 0-100.
   * Fitness balances expected KPI lift, revenue growth against costs and risks.
   */
  public static calculateFitness(sim: EvolutionSimulation): number {
    const kpiWeight = 0.4;
    const revenueWeight = 0.3;
    const riskPenaltyWeight = 0.2;
    const costPenaltyWeight = 0.1;

    // Normalizing values
    const normKPI = Math.min((sim.expectedKPI / 40) * 100, 100); // 40% target max
    const normRev = Math.min((sim.expectedRevenue / 3000) * 100, 100); // $3000 target max
    const riskScore = 100 - sim.expectedRisk; // lower risk = higher score
    const costScore = Math.max(100 - (sim.expectedCost / 500) * 100, 0); // lower cost = higher score

    const fitness =
      normKPI * kpiWeight +
      normRev * revenueWeight +
      riskScore * riskPenaltyWeight +
      costScore * costPenaltyWeight;

    return Number(fitness.toFixed(1));
  }
}
