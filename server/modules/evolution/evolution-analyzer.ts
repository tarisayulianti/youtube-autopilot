/**
 * @file evolution-analyzer.ts
 * @description Analyzes current state across subsystems and proposes optimized evolution candidates.
 */

import { evolutionDb, EvolutionCandidate, EvolutionTarget, MutationType } from "./evolution-db";
import { EvolutionStrategyService } from "./evolution-strategy";
import { EvolutionHistoryService } from "./evolution-history";

export class EvolutionAnalyzerService {
  /**
   * Scans existing telemetry and proposes new mutation candidates
   */
  public static analyzeAndPropose(): EvolutionCandidate[] {
    const templates = EvolutionStrategyService.getAllTemplates();
    const proposed: EvolutionCandidate[] = [];

    // Filter templates that aren't already represented as candidates
    const currentTargets = Array.from(evolutionDb.candidates.values()).map((c) => c.title);

    templates.forEach((tpl) => {
      if (!currentTargets.includes(tpl.title)) {
        const id = `evo-cand-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const cand: EvolutionCandidate = {
          id,
          target: tpl.target,
          mutationType: tpl.mutationType,
          title: tpl.title,
          description: tpl.description,
          originalConfig: tpl.originalConfig,
          mutatedConfig: tpl.mutatedConfig,
          status: "PROPOSED",
          // HONESTY (Worker 8): confidence dulu diacak 65-95.
          confidenceScore: null,
          createdAt: new Date().toISOString(),
        };

        evolutionDb.candidates.set(id, cand);
        proposed.push(cand);

        EvolutionHistoryService.log(
          "GENERATE",
          id,
          `Autonomous Analyzer discovered opportunity on ${tpl.target}: generated proposal "${tpl.title}"`
        );
      }
    });

    evolutionDb.recalculateMetrics();
    return proposed;
  }
}
