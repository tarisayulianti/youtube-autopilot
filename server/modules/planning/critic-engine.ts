/**
 * @file critic-engine.ts
 * @description Evaluates reasoning, plans, and execution, and triggers automatic replanning when scores fall below standard thresholds.
 */

import { planningDb, CriticReport } from "./planning-db";
import { GoalEngine } from "./goal-engine";

export class CriticEngine {
  /**
   * Evaluates planning and execution parameters of an active plan.
   * If overall score falls below 60, triggers an automatic REPLANNING status on the target goal node.
   */
  public static reviewPlan(
    planId: string,
    decQual: CriticReport["decisionQuality"],
    reasQual: CriticReport["reasoningQuality"],
    planQual: CriticReport["planQuality"],
    execQual: CriticReport["executionQuality"],
    resQual: CriticReport["resultQuality"],
    feedback: string
  ): CriticReport {
    const reportId = `rep-c-${Math.random().toString(36).substr(2, 9)}`;

    // Calculate dynamic scores based on rankings
    const ratingValues = { EXCELLENT: 20, GOOD: 16, AVERAGE: 12, POOR: 6 };
    const score = ratingValues[decQual] + ratingValues[reasQual] + ratingValues[planQual] + ratingValues[execQual] + ratingValues[resQual];

    // Request replanning if score is poor
    const needsReplanning = score < 65;

    const report: CriticReport = {
      reportId,
      planId,
      decisionQuality: decQual,
      reasoningQuality: reasQual,
      planQuality: planQual,
      executionQuality: execQual,
      resultQuality: resQual,
      score,
      needsReplanning,
      feedback,
      criticAgentId: "agent-audit",
      timestamp: new Date().toISOString()
    };

    planningDb.criticisms.set(reportId, report);

    if (needsReplanning) {
      // Trigger automatic replanning on the target GoalNode
      GoalEngine.updateNode(planId, { status: "REPLANNING", progress: 0 });
    }

    return report;
  }

  public static listCriticReports(): CriticReport[] {
    return Array.from(planningDb.criticisms.values());
  }
}
export default CriticEngine;
