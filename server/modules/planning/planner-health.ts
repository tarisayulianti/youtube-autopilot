/**
 * @file planner-health.ts
 * @description Computes comprehensive health and intelligence metrics across the autonomous reasoning framework.
 */

import { planningDb } from "./planning-db";
import { GoalEngine } from "./goal-engine";

export interface PlannerHealthStatus {
  overallScore: number;
  totalGoalsCount: number;
  completedGoalsCount: number;
  failedGoalsCount: number;
  replannedGoalsCount: number;
  activeReasoningChains: number;
  unverifiedTasksCount: number;
  timestamp: string;
}

export class PlannerHealth {
  public static calculateHealth(): PlannerHealthStatus {
    const nodes = GoalEngine.listNodes();
    const verifications = Array.from(planningDb.verifications.values());

    const total = nodes.length;
    const completed = nodes.filter(n => n.status === "COMPLETED").length;
    const failed = nodes.filter(n => n.status === "FAILED").length;
    const replanning = nodes.filter(n => n.status === "REPLANNING").length;

    // Dynamically calculate score
    const failuresPenalty = failed * 12;
    const replanningPenalty = replanning * 6;
    const computedScore = Math.max(50, Math.min(100, 100 - failuresPenalty - replanningPenalty));

    return {
      overallScore: computedScore,
      totalGoalsCount: total,
      completedGoalsCount: completed,
      failedGoalsCount: failed,
      replannedGoalsCount: replanning,
      activeReasoningChains: planningDb.chains.size,
      unverifiedTasksCount: total - verifications.length,
      timestamp: new Date().toISOString()
    };
  }
}
export default PlannerHealth;
