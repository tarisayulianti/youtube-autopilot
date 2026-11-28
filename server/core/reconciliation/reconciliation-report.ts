/**
 * @file reconciliation-report.ts
 * @description Generates the enterprise reconciliation report.
 */

import { ReconciliationOrchestrator } from "./reconciliation-orchestrator";
import { ReconciliationWatchdog } from "./reconciliation-watchdog";
import { RuleEngine } from "./reconciliation-rules";

export class ReconciliationReportGenerator {
  public static async generateReport() {
    const cycle = await ReconciliationOrchestrator.executeCycle();
    
    return {
      timestamp: new Date().toISOString(),
      reconciliationScore: cycle.score,
      rulesEvaluated: cycle.rulesCount,
      findings: cycle.findings,
      activeAlerts: ReconciliationWatchdog.getAlerts(),
      dependencyGraph: RuleEngine.getStandardRules().map(r => ({
        source: r.sourceConnector,
        target: r.targetConnector,
        category: r.category
      }))
    };
  }
}
