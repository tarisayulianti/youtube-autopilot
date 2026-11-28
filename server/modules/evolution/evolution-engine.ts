/**
 * @file evolution-engine.ts
 * @description Master orchestrator facade managing the end-to-end Autonomous Evolution pipeline.
 */

import { evolutionDb, EvolutionCandidate, EvolutionSimulation } from "./evolution-db";
import { EvolutionAnalyzerService } from "./evolution-analyzer";
import { EvolutionSimulatorService } from "./evolution-simulator";
import { EvolutionValidatorService } from "./evolution-validator";
import { EvolutionMutationService } from "./evolution-mutation";
import { EvolutionScoreService } from "./evolution-score";
import { EvolutionHistoryService } from "./evolution-history";

export class EvolutionEngine {
  private static instance: EvolutionEngine;

  private constructor() {}

  public static getInstance(): EvolutionEngine {
    if (!EvolutionEngine.instance) {
      EvolutionEngine.instance = new EvolutionEngine();
    }
    return EvolutionEngine.instance;
  }

  /**
   * Run the full evolution cycle: Observe & Analyze -> Generate -> Mutate -> Simulate -> Validate -> Approve
   */
  public async executeCycle(): Promise<{ proposed: EvolutionCandidate[]; simulated: EvolutionSimulation[] }> {
    // 1. Analyze and propose candidates
    const proposed = EvolutionAnalyzerService.analyzeAndPropose();

    // 2. Automatically simulate proposed candidates to assess expected KPI lifts
    const simulated: EvolutionSimulation[] = [];
    for (const cand of proposed) {
      const sim = EvolutionSimulatorService.simulateCandidate(cand.id);
      if (sim) {
        simulated.push(sim);

        // 3. Score fitness and update candidate properties
        const fitness = EvolutionScoreService.calculateFitness(sim);
        cand.description += ` [Fitness: ${fitness}]`;
        evolutionDb.candidates.set(cand.id, cand);
      }
    }

    evolutionDb.recalculateMetrics();
    return { proposed, simulated };
  }

  /**
   * Evaluates a candidate, validates constraints, and deploys.
   */
  public deployCandidate(id: string): { success: boolean; errors?: string[] } {
    const cand = evolutionDb.candidates.get(id);
    if (!cand) {
      return { success: false, errors: ["Candidate not found."] };
    }

    // Run validations
    const validation = EvolutionValidatorService.validate(cand);
    if (!validation.valid) {
      return { success: false, errors: validation.errors };
    }

    // Deploy config
    const res = EvolutionMutationService.applyMutation(id);
    if (!res.success) {
      return { success: false, errors: [res.error || "Mutation deployment failed."] };
    }

    return { success: true };
  }

  /**
   * Performs an instant safety rollback
   */
  public rollbackCandidate(id: string): { success: boolean; errors?: string[] } {
    const res = EvolutionMutationService.rollbackMutation(id);
    if (!res.success) {
      return { success: false, errors: [res.error || "Rollback failed."] };
    }
    return { success: true };
  }
}

export const evolutionEngine = EvolutionEngine.getInstance();
