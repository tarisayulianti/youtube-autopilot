/**
 * @file evolution-mutation.ts
 * @description Manages configuration mutations and structural transition operations.
 */

import { evolutionDb, EvolutionCandidate } from "./evolution-db";
import { EvolutionHistoryService } from "./evolution-history";

export class EvolutionMutationService {
  public static applyMutation(candidateId: string): { success: boolean; error?: string } {
    const cand = evolutionDb.candidates.get(candidateId);
    if (!cand) {
      return { success: false, error: "Candidate not found." };
    }

    if (cand.status === "DEPLOYED") {
      return { success: false, error: "Mutation is already deployed." };
    }

    cand.status = "DEPLOYED";
    evolutionDb.candidates.set(candidateId, cand);
    
    EvolutionHistoryService.log(
      "DEPLOY",
      cand.id,
      `Successfully deployed mutated parameters for "${cand.title}" into operational rules.`
    );

    evolutionDb.recalculateMetrics();
    return { success: true };
  }

  public static rollbackMutation(candidateId: string): { success: boolean; error?: string } {
    const cand = evolutionDb.candidates.get(candidateId);
    if (!cand) {
      return { success: false, error: "Candidate not found." };
    }

    if (cand.status !== "DEPLOYED") {
      return { success: false, error: "Candidate is not in deployed state." };
    }

    cand.status = "ARCHIVED";
    evolutionDb.candidates.set(candidateId, cand);

    evolutionDb.rollbackLog.push({
      candidateId: cand.id,
      revertedAt: new Date().toISOString(),
      config: cand.originalConfig,
    });

    EvolutionHistoryService.log(
      "ROLLBACK",
      cand.id,
      `Rolled back config changes for "${cand.title}" and restored original configuration.`
    );

    evolutionDb.recalculateMetrics();
    return { success: true };
  }
}
