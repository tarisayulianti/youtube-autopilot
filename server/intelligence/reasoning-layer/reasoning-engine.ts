/**
 * @file reasoning-engine.ts
 * @description Master reasoning engine unifying causal inference trees, strategic hypothesis evaluation, and confidence scores.
 */

import { CausalReasoner } from "./causal-reasoner";
import { HypothesisEvaluator } from "./hypothesis-evaluator";
import { ExecutiveReasoningResult } from "./reasoning-types";

export class ReasoningEngine {
  /**
   * Compiles complete executive reasoning result.
   */
  public static executeReasoning(): ExecutiveReasoningResult {
    const trees = CausalReasoner.analyzeCausalInferences();
    const hypotheses = HypothesisEvaluator.evaluateHypotheses();

    const criticalInferences = trees.filter((t) => t.primaryNode.severity === "CRITICAL" || t.primaryNode.severity === "HIGH");
    
    const confidenceSum = trees.reduce((acc, t) => acc + t.overallConfidencePct, 0);
    const overallReasoningConfidence = trees.length > 0 ? Math.round(confidenceSum / trees.length) : 95;

    const summaryText = criticalInferences.length > 0
      ? `Reasoning Layer identified ${criticalInferences.length} elevated system inference nodes. High-confidence evidence chains compiled.`
      : `Reasoning Layer verified all core operational nodes within normal parameter bounds. System confidence at ${overallReasoningConfidence}%.`;

    return {
      timestamp: new Date().toISOString(),
      trees,
      hypotheses,
      overallReasoningConfidence,
      criticalInferenceCount: criticalInferences.length,
      summaryText
    };
  }
}
