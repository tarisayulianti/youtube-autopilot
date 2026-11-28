/**
 * @file simulation-engine.ts
 * @description Runs predictive feasibility and payoff simulations on candidate goals.
 */

import { goalDb, SimulationReport, CandidateGoal } from "./goal-db";

export class SimulationEngine {
  public static simulateGoal(goal: Partial<CandidateGoal>): SimulationReport {
    const name = goal.name || "Unnamed Simulated Goal";
    
    // Deterministic simulation calculations based on goal name and estimated ROI
    const lengthFactor = name.length;
    const estRoi = goal.estimatedRoi || 5.0;
    
    const probabilityOfSuccess = Number((Math.min(0.5 + (lengthFactor % 4) * 0.1, 0.95)).toFixed(2));
    const expectedCostUsd = Math.round(150 + (lengthFactor * 12) + (estRoi * 40));
    const expectedRevenueUsd = Math.round(expectedCostUsd * estRoi * (probabilityOfSuccess + 0.2));
    const riskFactor = Math.round(Math.max(100 - (probabilityOfSuccess * 100) - (estRoi > 10 ? -20 : 10), 5));
    const confidence = Math.round(Math.min(80 + (lengthFactor % 19), 98));

    let status: SimulationReport["status"] = "FEASIBLE";
    if (probabilityOfSuccess < 0.6 || riskFactor > 60) {
      status = "HIGH_RISK";
    }
    if (probabilityOfSuccess < 0.45) {
      status = "UNFEASIBLE";
    }

    const report: SimulationReport = {
      id: `sim-rep-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      goalName: name,
      probabilityOfSuccess,
      expectedCostUsd,
      expectedRevenueUsd,
      riskFactor,
      confidence,
      status,
      simulatedAt: new Date().toISOString()
    };

    goalDb.simulations.set(report.id, report);
    goalDb.metrics.simulationsRun++;
    return report;
  }
}
