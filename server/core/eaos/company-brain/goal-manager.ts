/**
 * @file goal-manager.ts
 * @description EAOS v2 Company Brain Goal Manager.
 * Orchestrates goals, department alignment, and task trees across the entire enterprise stack.
 *
 * @architecture Enterprise Operating System Kernel
 * @cohesion High - Strictly maps corporate targets to running agent/runtime objectives.
 * @coupling Low - Publishes Goal lifecycle events via the standard EventDispatcher.
 *
 * Purpose:
 *   Structures and validates objective completion. Ensures runtimes and agents align with high-level corporate goals.
 *
 * Responsibilities:
 *   - Structure and manage Company, Department, Agent, and Runtime goals.
 *   - Map hierarchal alignments, priorities, and dependency blockers.
 *   - Track completion status, progress metrics, and historic achievements.
 *
 * Dependencies:
 *   - event-contract.ts
 *   - event-dispatcher.ts
 *
 * Lifecycle:
 *   - Initialized at system startup. Standard DI registration in Kernel.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type GoalTier = 'company' | 'department' | 'agent' | 'runtime';
export type GoalStatus = 'pending' | 'in_progress' | 'blocked' | 'completed' | 'failed';

export interface EnterpriseGoal {
  id: string;
  tier: GoalTier;
  title: string;
  description: string;
  status: GoalStatus;
  priority: number; // Higher numbers run first
  progress: number; // 0 to 100 percentage
  parentId?: string; // Links to parent Goal (Hierarchy)
  dependencies: string[]; // List of Goal IDs that must be completed first
  assignedTo?: string; // Subsystem, Department Name, or Agent ID
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export class GoalManager {
  private static instance: GoalManager;
  private dispatcher: EventDispatcher;
  private goals: Map<string, EnterpriseGoal> = new Map();

  constructor(dispatcher: EventDispatcher = EventDispatcher.getInstance()) {
    this.dispatcher = dispatcher;
    this.loadSeedGoals();
  }

  public static getInstance(): GoalManager {
    if (!GoalManager.instance) {
      GoalManager.instance = new GoalManager();
    }
    return GoalManager.instance;
  }

  /**
   * Registers a new Goal into the enterprise target tree.
   */
  public async createGoal(params: {
    tier: GoalTier;
    title: string;
    description: string;
    priority?: number;
    parentId?: string;
    dependencies?: string[];
    assignedTo?: string;
    metadata?: Record<string, any>;
  }): Promise<EnterpriseGoal> {
    const id = `goal_${params.tier}_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const now = new Date();

    const goal: EnterpriseGoal = {
      id,
      tier: params.tier,
      title: params.title,
      description: params.description,
      status: 'pending',
      priority: params.priority ?? 0,
      progress: 0,
      parentId: params.parentId,
      dependencies: params.dependencies ?? [],
      assignedTo: params.assignedTo,
      metadata: params.metadata || {},
      createdAt: now,
      updatedAt: now
    };

    // Verify parent validity
    if (params.parentId && !this.goals.has(params.parentId)) {
      console.warn(`[GoalManager] Setting parent ID ${params.parentId} that does not currently exist in active registry.`);
    }

    this.goals.set(id, goal);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.goal.created',
      source: 'company-brain.goal-manager',
      payload: { id, tier: goal.tier, title: goal.title }
    }));

    return goal;
  }

  /**
   * Updates progress and status of a goal
   */
  public async updateProgress(id: string, progress: number, status?: GoalStatus): Promise<EnterpriseGoal | null> {
    const goal = this.goals.get(id);
    if (!goal) return null;

    goal.progress = Math.min(100, Math.max(0, progress));
    goal.updatedAt = new Date();

    if (status) {
      goal.status = status;
    }

    if (goal.progress === 100 && goal.status !== 'completed') {
      goal.status = 'completed';
      goal.completedAt = new Date();
    }

    this.goals.set(id, goal);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.goal.updated',
      source: 'company-brain.goal-manager',
      payload: { id, progress: goal.progress, status: goal.status }
    }));

    // Cascade update to check blocked dependencies
    if (goal.status === 'completed') {
      await this.evaluateBlockedDependencies();
    }

    return goal;
  }

  /**
   * Evaluates and updates dependency blockages on goals
   */
  private async evaluateBlockedDependencies(): Promise<void> {
    for (const goal of this.goals.values()) {
      if (goal.status === 'blocked') {
        const hasUnresolvedDependency = goal.dependencies.some(depId => {
          const depGoal = this.goals.get(depId);
          return !depGoal || depGoal.status !== 'completed';
        });

        if (!hasUnresolvedDependency) {
          goal.status = 'pending';
          goal.updatedAt = new Date();
          this.goals.set(goal.id, goal);

          await this.dispatcher.publish(createEnterpriseEvent({
            type: 'company_brain.goal.unblocked',
            source: 'company-brain.goal-manager',
            payload: { id: goal.id }
          }));
        }
      }
    }
  }

  /**
   * Returns complete path to corporate goal root (Hierarchy resolution)
   */
  public getGoalPath(id: string): EnterpriseGoal[] {
    const path: EnterpriseGoal[] = [];
    let current = this.goals.get(id);

    while (current) {
      path.unshift(current);
      current = current.parentId ? this.goals.get(current.parentId) : undefined;
    }

    return path;
  }

  /**
   * Retrieves active goals for a tier
   */
  public queryByTier(tier: GoalTier): EnterpriseGoal[] {
    return Array.from(this.goals.values()).filter(g => g.tier === tier);
  }

  /**
   * Retrieves full goal history (including completed/failed elements)
   */
  public getHistory(): EnterpriseGoal[] {
    return Array.from(this.goals.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  /**
   * Load seed corporate operational targets
   */
  private loadSeedGoals(): void {
    this.createGoal({
      tier: 'company',
      title: 'Achieve perfect EAOS v2 core resilience',
      description: 'Ensure 100% test passing, automated fault recoveries, and seamless high-integrity logging.',
      priority: 100
    }).then(parent => {
      this.createGoal({
        tier: 'department',
        title: 'Launch Enterprise Messaging Plane',
        description: 'Implement durable event persistence and bridged backwards compatible pipelines.',
        priority: 80,
        parentId: parent.id
      });
    }).catch(err => {
      console.error('[GoalManager] Failed to load corporate seed goal tree:', err);
    });
  }

  public clear(): void {
    this.goals.clear();
  }
}
