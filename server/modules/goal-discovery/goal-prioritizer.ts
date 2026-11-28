/**
 * @file goal-prioritizer.ts
 * @description Automatically prioritizes goals according to impact, cost, confidence, and resource complexity.
 */

import { goalDb, CandidateGoal } from "./goal-db";

export class GoalPrioritizer {
  public static prioritizeAllCandidates(): CandidateGoal[] {
    const list = Array.from(goalDb.candidates.values());

    const prioritized = list.map((goal) => {
      // Calculate dynamic score: ROI * confidence / 10
      const score = (goal.estimatedRoi * goal.confidence) / 10;
      let priority: CandidateGoal["priority"] = "LOW";

      if (score > 60) {
        priority = "EMERGENCY";
      } else if (score > 40) {
        priority = "HIGH";
      } else if (score > 25) {
        priority = "MEDIUM";
      }

      const updated: CandidateGoal = {
        ...goal,
        priority
      };
      goalDb.candidates.set(goal.id, updated);
      return updated;
    });

    return prioritized;
  }
}
