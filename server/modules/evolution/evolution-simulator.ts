/**
 * @file evolution-simulator.ts
 * @description Simulates mutations to estimate KPI lift, revenue shifts, costs, risk levels, and confidence.
 */

import { evolutionDb, EvolutionSimulation } from "./evolution-db";
import { EvolutionHistoryService } from "./evolution-history";

export class EvolutionSimulatorService {
  public static simulateCandidate(candidateId: string): EvolutionSimulation | null {
    const cand = evolutionDb.candidates.get(candidateId);
    if (!cand) return null;

    // Remove any existing simulation for this candidate to prevent duplicates
    const simsList = Array.from(evolutionDb.simulations.values());
    const existing = simsList.find((s) => s.candidateId === candidateId);
    if (existing) {
      evolutionDb.simulations.delete(existing.id);
    }

    const simId = `evo-sim-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // Mathematical simulation models based on mutation type
    let expectedKPI = 0;
    let expectedRevenue = 0;
    let expectedCost = 0;
    let expectedRisk = 0;

    switch (cand.mutationType) {
      case "Parameter Mutation":
        expectedKPI = 12.5;
        expectedRevenue = 950;
        expectedCost = 80;
        expectedRisk = 8;
        break;
      case "Strategy Mutation":
        expectedKPI = 22.4;
        expectedRevenue = 1850;
        expectedCost = 350;
        expectedRisk = 18;
        break;
      case "Execution Mutation":
        expectedKPI = 18.2;
        expectedRevenue = 1400;
        expectedCost = 200;
        expectedRisk = 12;
        break;
      default:
        expectedKPI = 10.0 + Math.random() * 15;
        expectedRevenue = 500 + Math.floor(Math.random() * 1000);
        expectedCost = 100 + Math.floor(Math.random() * 200);
        expectedRisk = 5 + Math.floor(Math.random() * 15);
    }

    const expectedConfidence = cand.confidenceScore;

    const sim: EvolutionSimulation = {
      id: simId,
      candidateId,
      expectedKPI: Number(expectedKPI.toFixed(1)),
      expectedRevenue,
      expectedCost,
      expectedRisk,
      expectedConfidence,
      simulatedAt: new Date().toISOString(),
    };

    evolutionDb.simulations.set(simId, sim);
    
    EvolutionHistoryService.log(
      "SIMULATE",
      candidateId,
      `Ran performance simulator on "${cand.title}". Estimated Lift: +${sim.expectedKPI}%, Est Net Rev: +$${sim.expectedRevenue}`
    );

    evolutionDb.recalculateMetrics();
    return sim;
  }
}
