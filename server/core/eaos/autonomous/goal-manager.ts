/**
 * @file goal-manager.ts
 * @description Goal Manager for EAOS v2.
 * Stores enterprise strategic goals and tracks lifecycle progress, publishing goal lifecycle events.
 *
 * @architecture Autonomous Operating & Governance Layer
 * @cohesion High - Focused on goal registry, tracking goal completion, and publishing goal events.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface EnterpriseGoal {
  goalId: string;
  title: string;
  description: string;
  targetMetric: string;
  targetValue: number;
  currentValue: number;
  status: 'CREATED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  createdAt: Date;
  completedAt?: Date;
}

export class GoalManager {
  private static instance: GoalManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private goals: Map<string, EnterpriseGoal> = new Map();

  private constructor() {
    this.seedDefaultGoals();
  }

  public static getInstance(): GoalManager {
    if (!GoalManager.instance) {
      GoalManager.instance = new GoalManager();
    }
    return GoalManager.instance;
  }

  private seedDefaultGoals(): void {
    const defaultGoal: EnterpriseGoal = {
      goalId: 'goal-001-autonomous-uptime',
      title: 'Maintain 99.99% Autonomous Platform Availability',
      description: 'Ensure all EAOS microservices and agents run with zero unplanned downtime',
      targetMetric: 'AvailabilityPercentage',
      targetValue: 99.99,
      currentValue: 99.99,
      status: 'IN_PROGRESS',
      createdAt: new Date()
    };
    this.goals.set(defaultGoal.goalId, defaultGoal);
  }

  /**
   * Registers a new enterprise strategic goal and publishes goal created event.
   */
  public async createGoal(title: string, description: string, targetMetric: string, targetValue: number): Promise<EnterpriseGoal> {
    const goalId = `goal-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`;
    const goal: EnterpriseGoal = {
      goalId,
      title,
      description,
      targetMetric,
      targetValue,
      currentValue: 0,
      status: 'CREATED',
      createdAt: new Date()
    };

    this.goals.set(goalId, goal);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'autonomous.goal.created',
        source: 'goal-manager',
        payload: { goalId, title, targetMetric, targetValue }
      })
    );

    return goal;
  }

  /**
   * Marks a goal as completed and publishes goal completed event.
   */
  public async completeGoal(goalId: string): Promise<EnterpriseGoal | null> {
    const goal = this.goals.get(goalId);
    if (!goal) return null;

    goal.status = 'COMPLETED';
    goal.currentValue = goal.targetValue;
    goal.completedAt = new Date();

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'autonomous.goal.completed',
        source: 'goal-manager',
        payload: { goalId, title: goal.title, completedAt: goal.completedAt }
      })
    );

    return goal;
  }

  public getGoals(): EnterpriseGoal[] {
    return Array.from(this.goals.values());
  }
}
