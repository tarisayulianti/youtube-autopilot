/**
 * @file execution-planner.ts
 * @description Execution Planner for EAOS v2.
 * Transforms cognitive DecisionObjects into executable execution plans comprising stages, checkpoints, and rollback strategies.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on decision-to-plan translation, stage decomposition, checkpoint placement, and rollback strategy generation.
 */

export interface ExecutionStage {
  stageId: string;
  name: string;
  order: number;
  action: string;
  targetService: string;
  hasCheckpoint: boolean;
}

export interface ExecutionPlan {
  planId: string;
  decisionId: string;
  stages: ExecutionStage[];
  checkpointsCount: number;
  rollbackStrategy: 'IMMEDIATE_STOP' | 'STAGE_BY_STAGE_REVERT' | 'FULL_COMPENSATING_TRANSACTION';
  createdAt: Date;
}

export class ExecutionPlanner {
  private static instance: ExecutionPlanner;

  private constructor() {}

  public static getInstance(): ExecutionPlanner {
    if (!ExecutionPlanner.instance) {
      ExecutionPlanner.instance = new ExecutionPlanner();
    }
    return ExecutionPlanner.instance;
  }

  /**
   * Generates a structured execution plan from a decision specification.
   */
  public createPlan(decisionId: string, actions: Array<{ name: string; targetService: string }>): ExecutionPlan {
    const stages: ExecutionStage[] = actions.map((act, idx) => ({
      stageId: `stage-${idx + 1}-${Math.random().toString(36).substring(2, 6)}`,
      name: act.name,
      order: idx + 1,
      action: act.name,
      targetService: act.targetService,
      hasCheckpoint: true
    }));

    return {
      planId: `plan-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      decisionId,
      stages,
      checkpointsCount: stages.length,
      rollbackStrategy: 'STAGE_BY_STAGE_REVERT',
      createdAt: new Date()
    };
  }
}
