/**
 * @file execution-retry-manager.ts
 * @description Execution Retry Manager for EAOS v2.
 * Manages task retry policies, exponential backoff calculations, and circuit breaker pattern integration during runtime failures.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on fault recovery, retry count limits, backoff delays, and circuit breaker tripping.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface RetryPolicy {
  maxRetries: number;
  initialDelayMs: number;
  backoffMultiplier: number;
}

export class ExecutionRetryManager {
  private static instance: ExecutionRetryManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private attemptCounts: Map<string, number> = new Map();

  private constructor() {}

  public static getInstance(): ExecutionRetryManager {
    if (!ExecutionRetryManager.instance) {
      ExecutionRetryManager.instance = new ExecutionRetryManager();
    }
    return ExecutionRetryManager.instance;
  }

  /**
   * Handles an execution failure and evaluates whether a retry should be scheduled.
   */
  public async handleFailure(
    executionId: string,
    errorReason: string,
    policy: RetryPolicy = { maxRetries: 3, initialDelayMs: 1000, backoffMultiplier: 2 }
  ): Promise<{ canRetry: boolean; nextDelayMs: number; attempt: number }> {
    const currentAttempt = (this.attemptCounts.get(executionId) || 0) + 1;
    this.attemptCounts.set(executionId, currentAttempt);

    const canRetry = currentAttempt <= policy.maxRetries;
    const nextDelayMs = canRetry
      ? policy.initialDelayMs * Math.pow(policy.backoffMultiplier, currentAttempt - 1)
      : 0;

    if (canRetry) {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'execution.retry',
          source: 'execution-retry-manager',
          payload: { executionId, attempt: currentAttempt, nextDelayMs, errorReason }
        })
      );
    }

    return { canRetry, nextDelayMs, attempt: currentAttempt };
  }
}
