/**
 * @file executive-memory-engine.ts
 * @description Facade orchestrating the executive memory and decision sub-systems.
 */

import { ExecutiveMemoryStore } from "./executive-memory-store";
import { ExecutiveDecisionEngine } from "./executive-decision-engine";
import { ExecutivePatternEngine } from "./executive-pattern-engine";
import { ExecutiveStrategyLibrary } from "./executive-strategy-library";
import { ExecutiveActionLedger } from "./executive-action-ledger";
import { ExecutiveLearningEngine } from "./executive-learning-engine";
import { ExecutiveMemoryWatchdog } from "./executive-memory-watchdog";

export class ExecutiveMemoryEngine {
  public static async generateReport(currentContext: Record<string, any> = { trafficDrop: true, apiLatency: "high" }) {
    const cases = ExecutiveMemoryStore.getCases();
    const patterns = ExecutivePatternEngine.detectPatterns(cases);
    const recommendations = ExecutiveDecisionEngine.getRecommendations(currentContext);
    const strategies = ExecutiveStrategyLibrary.getStrategies();
    const ledger = ExecutiveActionLedger.getEntries();
    const learning = ExecutiveLearningEngine.getLearningProgress();
    const alerts = ExecutiveMemoryWatchdog.getAlerts();

    return {
      timestamp: new Date().toISOString(),
      recommendations,
      patterns,
      learningProgress: learning,
      alerts,
      statistics: {
        totalCases: cases.length,
        totalStrategies: strategies.length,
        totalLedgerEntries: ledger.length
      }
    };
  }
}
