/**
 * @file reconciliation-score.ts
 * @description Computes the overall Enterprise Reconciliation Score.
 */

import { ReconciliationFinding } from "./reconciliation-engine";
import { ReconciliationRule } from "./reconciliation-rules";

export class ReconciliationScore {
  public static calculate(
    rules: ReconciliationRule[],
    findings: ReconciliationFinding[]
  ): number {
    if (rules.length === 0) return 1.0;

    const totalRules = rules.length;
    let penalty = 0;

    for (const finding of findings) {
      switch (finding.severity) {
        case "LOW": penalty += 0.05; break;
        case "MEDIUM": penalty += 0.1; break;
        case "HIGH": penalty += 0.2; break;
        case "CRITICAL": penalty += 0.4; break;
      }
    }

    // Max penalty per rule is conceptually capped but we calculate a global score
    const rawScore = 1.0 - (penalty / totalRules);
    return Math.max(0, Math.min(1.0, rawScore));
  }
}
