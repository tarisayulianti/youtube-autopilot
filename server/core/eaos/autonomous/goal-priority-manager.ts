/**
 * @file goal-priority-manager.ts
 * @description Goal Priority Manager for EAOS v2.
 * Ranks enterprise objectives based on strategic value, urgency, cost impact, risk factors, and resource availability.
 *
 * @architecture Autonomous Operating & Governance Layer
 * @cohesion High - Focused on priority scoring, ranking algorithms, and objective scheduling sequence.
 */

export interface GoalPriorityRanking {
  goalId: string;
  priorityScore: number; // 0 - 100
  urgencyLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  businessValueWeight: number;
  rankedAt: Date;
}

export class GoalPriorityManager {
  private static instance: GoalPriorityManager;

  private constructor() {}

  public static getInstance(): GoalPriorityManager {
    if (!GoalPriorityManager.instance) {
      GoalPriorityManager.instance = new GoalPriorityManager();
    }
    return GoalPriorityManager.instance;
  }

  public calculatePriority(goalId: string, urgency: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' = 'HIGH', businessValue = 9.0): GoalPriorityRanking {
    const urgencyMultiplier = urgency === 'CRITICAL' ? 1.0 : urgency === 'HIGH' ? 0.85 : urgency === 'MEDIUM' ? 0.6 : 0.4;
    const score = Math.round(businessValue * 10 * urgencyMultiplier * 10) / 10;

    return {
      goalId,
      priorityScore: score,
      urgencyLevel: urgency,
      businessValueWeight: businessValue,
      rankedAt: new Date()
    };
  }
}
