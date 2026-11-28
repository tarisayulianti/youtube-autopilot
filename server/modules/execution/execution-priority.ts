/**
 * @file execution-priority.ts
 * @description Allocates priority levels, schedules queues (FIFO, Priority, Emergency, Recovery, etc.)
 */

import { execDb, ExecutionSession } from "./execution-db";

export class ExecutionPriority {
  /**
   * Sorts the queue based on priority strategies
   */
  public static sortQueueByStrategy(queue: string[]): string[] {
    const sessions = Array.from(execDb.sessions.values());
    
    // Sort logic: Emergency priorities first, then high confidence, then FIFO sequence
    return [...queue].sort((aId, bId) => {
      const sessA = execDb.sessions.get(aId);
      const sessB = execDb.sessions.get(bId);
      if (!sessA) return 1;
      if (!sessB) return -1;

      // Emergency override check
      const aIsEmergency = sessA.dispatchStrategy === "Emergency Override" || sessA.dispatchStrategy === "CEO Override";
      const bIsEmergency = sessB.dispatchStrategy === "Emergency Override" || sessB.dispatchStrategy === "CEO Override";
      if (aIsEmergency && !bIsEmergency) return -1;
      if (!aIsEmergency && bIsEmergency) return 1;

      // Fallback: higher estimated confidence comes first
      return sessB.estimatedConfidencePercent - sessA.estimatedConfidencePercent;
    });
  }

  /**
   * Calculates estimated execution metrics before launching a session
   */
  public static preEvaluateSession(sess: Partial<ExecutionSession>): {
    estimatedRuntimeMs: number;
    estimatedCostUsd: number;
    eta: string;
    confidence: number;
  } {
    const nameLength = (sess.goalId || "").length + (sess.workflowId || "").length;
    const estRuntime = 3000 + (nameLength * 120);
    const estCost = Number((0.02 + (nameLength * 0.005)).toFixed(3));
    const confidence = Math.min(85 + (nameLength % 14), 98);
    const eta = new Date(Date.now() + estRuntime).toISOString();

    return {
      estimatedRuntimeMs: estRuntime,
      estimatedCostUsd: estCost,
      eta,
      confidence,
    };
  }
}
