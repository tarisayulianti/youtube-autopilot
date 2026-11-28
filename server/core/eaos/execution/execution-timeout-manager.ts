/**
 * @file execution-timeout-manager.ts
 * @description Execution Timeout Manager for EAOS v2.
 * Enforces task deadlines, execution timeouts, heartbeat validations, and expiration cancellations.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on deadline tracking, heartbeat validation, and timeout event handling.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface ActiveExecutionHeartbeat {
  executionId: string;
  lastHeartbeatAt: Date;
  timeoutMs: number;
}

export class ExecutionTimeoutManager {
  private static instance: ExecutionTimeoutManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private heartbeats: Map<string, ActiveExecutionHeartbeat> = new Map();

  private constructor() {}

  public static getInstance(): ExecutionTimeoutManager {
    if (!ExecutionTimeoutManager.instance) {
      ExecutionTimeoutManager.instance = new ExecutionTimeoutManager();
    }
    return ExecutionTimeoutManager.instance;
  }

  /**
   * Registers a heartbeat listener for an active execution task.
   */
  public registerHeartbeat(executionId: string, timeoutMs = 60000): void {
    this.heartbeats.set(executionId, {
      executionId,
      lastHeartbeatAt: new Date(),
      timeoutMs
    });
  }

  /**
   * Updates last heartbeat time for an execution.
   */
  public recordHeartbeat(executionId: string): void {
    const hb = this.heartbeats.get(executionId);
    if (hb) {
      hb.lastHeartbeatAt = new Date();
      this.heartbeats.set(executionId, hb);
    }
  }

  /**
   * Checks if an execution has timed out and fires timeout event if expired.
   */
  public async checkTimeout(executionId: string): Promise<boolean> {
    const hb = this.heartbeats.get(executionId);
    if (!hb) return false;

    const elapsed = Date.now() - hb.lastHeartbeatAt.getTime();
    const isTimeout = elapsed > hb.timeoutMs;

    if (isTimeout) {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'execution.timeout',
          source: 'execution-timeout-manager',
          payload: { executionId, elapsedMs: elapsed, timeoutThresholdMs: hb.timeoutMs }
        })
      );
    }

    return isTimeout;
  }
}
