/**
 * @file reconciliation-engine.ts
 * @description Core engine for validating consistency between enterprise connectors.
 */

import { ReconciliationRule, RuleEngine } from "./reconciliation-rules";
import { ReconciliationScore } from "./reconciliation-score";

export interface ReconciliationFinding {
  id: string;
  ruleId: string;
  description: string;
  expectedValue: number | string;
  actualValue: number | string;
  delta: number;
  confidence: number;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  rootCauseCandidates: string[];
  timestamp: string;
}

export class ReconciliationEngine {
  public static evaluate(
    rules: ReconciliationRule[],
    dataStore: Map<string, any>
  ): ReconciliationFinding[] {
    const findings: ReconciliationFinding[] = [];
    const timestamp = new Date().toISOString();

    for (const rule of rules) {
      const evaluation = RuleEngine.evaluateRule(rule, dataStore);
      if (evaluation && !evaluation.isConsistent) {
        findings.push({
          id: `find_${rule.id}_${Date.now()}`,
          ruleId: rule.id,
          description: rule.description,
          expectedValue: evaluation.expected,
          actualValue: evaluation.actual,
          delta: evaluation.delta,
          confidence: evaluation.confidence,
          severity: evaluation.severity,
          rootCauseCandidates: evaluation.rootCauses || ["Unknown data drift"],
          timestamp,
        });
      }
    }
    return findings;
  }
}
