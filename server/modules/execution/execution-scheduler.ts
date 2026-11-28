/**
 * @file execution-scheduler.ts
 * @description Schedules priorities, processes queues, and manages execution delay timers.
 */

import { execDb } from "./execution-db";
import { ExecutionPriority } from "./execution-priority";
import { ExecutionDispatcher } from "./execution-dispatcher";

export class ExecutionScheduler {
  /**
   * Refreshes the execution sequence using priority sorting algorithms
   */
  public static processScheduledQueue() {
    if (execDb.queue.length === 0) return;

    // 1. Sort queue according to dynamic priority matrices
    const sortedQueue = ExecutionPriority.sortQueueByStrategy(execDb.queue);
    execDb.queue = sortedQueue;

    // 2. Dispatch top element if system resources permit (less than 4 running jobs)
    const runningCount = Array.from(execDb.sessions.values()).filter((s) => s.state === "RUNNING").length;
    if (runningCount < 4) {
      const nextSessId = execDb.queue.shift();
      if (nextSessId) {
        ExecutionDispatcher.dispatchSession(nextSessId);
      }
    }
  }
}
