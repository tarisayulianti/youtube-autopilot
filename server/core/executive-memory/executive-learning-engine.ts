/**
 * @file executive-learning-engine.ts
 * @description Compares prediction vs actual outcome, updates stats, preserves audit trail.
 */

import { ExecutiveActionLedger, LedgerEntry } from "./executive-action-ledger";
import { ExecutiveStrategyLibrary } from "./executive-strategy-library";
import { ExecutiveMemoryStore } from "./executive-memory-store";

export class ExecutiveLearningEngine {
  public static processOutcome(ledgerEntry: LedgerEntry) {
    // 1. Add to Action Ledger
    ExecutiveActionLedger.addEntry(ledgerEntry);

    // 2. Update Strategy Success Statistics
    ExecutiveStrategyLibrary.recordOutcome(ledgerEntry.strategyId, ledgerEntry.effectivenessScore);

    // 3. Add to Memory Store for future pattern matching
    ExecutiveMemoryStore.addCase({
      id: `case_${Date.now()}`,
      timestamp: new Date().toISOString(),
      context: ledgerEntry.problemContext,
      strategyId: ledgerEntry.strategyId,
      outcomeScore: ledgerEntry.effectivenessScore,
    });
  }

  public static getLearningProgress() {
    const entries = ExecutiveActionLedger.getEntries();
    let totalEffectiveness = 0;
    
    entries.forEach(e => {
      totalEffectiveness += e.effectivenessScore;
    });

    const averageEffectiveness = entries.length > 0 ? totalEffectiveness / entries.length : 0;

    return {
      totalDecisionsLearned: entries.length,
      averageEffectiveness,
      learningRate: 0.05, // Simulated derivative of effectiveness improvement over time
      lastLearnedAt: entries.length > 0 ? entries[entries.length - 1].timestamp : null
    };
  }
}
