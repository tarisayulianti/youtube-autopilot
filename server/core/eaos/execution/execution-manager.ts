/**
 * @file execution-manager.ts
 * @description Central Execution Authority for EAOS v2.
 * Oversees the lifecycle of autonomous decision executions, coordinating planning, risk evaluation, approvals, sandboxing, and runtime orchestration.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on central execution lifecycle management, execution request dispatching, and execution state tracking.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type ExecutionState =
  | 'CREATED'
  | 'VALIDATED'
  | 'APPROVED'
  | 'REJECTED'
  | 'RUNNING'
  | 'PAUSED'
  | 'COMPLETED'
  | 'FAILED'
  | 'ROLLBACK_IN_PROGRESS'
  | 'ROLLED_BACK';

export interface AutonomousExecution {
  id: string;
  decisionId: string;
  tenantId: string;
  title: string;
  state: ExecutionState;
  riskScore: number;
  approvedBy?: string;
  startedAt?: Date;
  completedAt?: Date;
}

export class ExecutionManager {
  private static instance: ExecutionManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private executions: Map<string, AutonomousExecution> = new Map();

  private constructor() {
    this.seedDefaultExecutions();
  }

  public static getInstance(): ExecutionManager {
    if (!ExecutionManager.instance) {
      ExecutionManager.instance = new ExecutionManager();
    }
    return ExecutionManager.instance;
  }

  private seedDefaultExecutions(): void {
    const defaultExec: AutonomousExecution = {
      id: 'exec-auto-001',
      decisionId: 'dec-fin-rebalance-01',
      tenantId: 'tenant-global-01',
      title: 'Autonomous Portfolio Rebalancing & Cost Center Budget Adjustment',
      state: 'COMPLETED',
      riskScore: 18,
      approvedBy: 'AUTO_POLICY_ENGINE',
      startedAt: new Date(Date.now() - 3600000),
      completedAt: new Date(Date.now() - 3000000)
    };
    this.executions.set(defaultExec.id, defaultExec);
  }

  /**
   * Registers a new autonomous decision execution task.
   */
  public async createExecution(
    decisionId: string,
    title: string,
    tenantId = 'tenant-global-01',
    riskScore = 15
  ): Promise<AutonomousExecution> {
    const exec: AutonomousExecution = {
      id: `exec-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      decisionId,
      tenantId,
      title,
      state: 'CREATED',
      riskScore
    };

    this.executions.set(exec.id, exec);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'execution.created',
        source: 'execution-manager',
        payload: { executionId: exec.id, decisionId, title, tenantId, riskScore }
      })
    );

    return exec;
  }

  /**
   * Updates state of an autonomous execution.
   */
  public updateState(id: string, state: ExecutionState): AutonomousExecution | null {
    const exec = this.executions.get(id);
    if (!exec) return null;

    exec.state = state;
    if (state === 'RUNNING' && !exec.startedAt) exec.startedAt = new Date();
    if (state === 'COMPLETED' || state === 'FAILED' || state === 'ROLLED_BACK') exec.completedAt = new Date();

    this.executions.set(id, exec);
    return exec;
  }

  public getExecution(id: string): AutonomousExecution | null {
    return this.executions.get(id) || null;
  }

  public listExecutions(): AutonomousExecution[] {
    return Array.from(this.executions.values());
  }
}
