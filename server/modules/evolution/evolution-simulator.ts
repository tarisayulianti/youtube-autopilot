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
    let expectedKPI: number | null = 0;
    let expectedRevenue: number | null = 0;
    let expectedCost: number | null = 0;
    let expectedRisk: number | null = 0;

    switch (cand.mutationType) {
      case "Parameter Mutation":
      case "Strategy Mutation":
      case "Execution Mutation":
        // HONESTY: dulu tiap tipe mutasi diberi estimasi deterministik
        // (KPI 12.5/22.4/18.2, revenue $950/1850/1400, dst.) tanpa model
        // yang terkalibrasi. Tanpa model nyata, estimasi = null.
        expectedKPI = null;
        expectedRevenue = null;
        expectedCost = null;
        expectedRisk = null;
        break;
      default:
        // HONESTY (Worker 8): tipe mutasi tak dikenal dulu diestimasi acak
        // (KPI 10-25, revenue $500-1500, cost $100-300, risk 5-20).
        // Tanpa model untuk tipe ini, semua estimasi null.
        expectedKPI = null;
        expectedRevenue = null;
        expectedCost = null;
        expectedRisk = null;
    }

    const expectedConfidence = cand.confidenceScore;

    const sim: EvolutionSimulation = {
      id: simId,
      candidateId,
      expectedKPI: expectedKPI === null ? null : Number(expectedKPI.toFixed(1)),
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
