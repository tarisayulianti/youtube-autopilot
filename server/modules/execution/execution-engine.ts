/**
 * @file execution-engine.ts
 * @description Main orchestrator wrapper for the Autonomous Execution Intelligence engine.
 */

import { execDb, ExecutionSession } from "./execution-db";
import { ExecutionDispatcher } from "./execution-dispatcher";
import { ExecutionRecovery } from "./execution-recovery";

export class ExecutionEngine {
  private static instance: ExecutionEngine;

  private constructor() {}

  public static getInstance(): ExecutionEngine {
    if (!ExecutionEngine.instance) {
      ExecutionEngine.instance = new ExecutionEngine();
    }
    return ExecutionEngine.instance;
  }

  /**
   * Submits a plan for autonomous execution
   */
  public submitPlanForExecution(
    goalId: string,
    planId: string,
    workflowId: string,
    strategy: string = "Capability Match"
  ): ExecutionSession {
    const sess = ExecutionDispatcher.enqueueSession(goalId, planId, workflowId, strategy);
    return sess;
  }

  /**
   * Manually terminates and cancels an execution session safely
   */
  public cancelSession(sessId: string) {
    ExecutionRecovery.safeCancel(sessId);
  }
}

export const executionEngine = ExecutionEngine.getInstance();
