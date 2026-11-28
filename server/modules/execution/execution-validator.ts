/**
 * @file execution-validator.ts
 * @description Audits execution metrics, detects deadlocks, starvation, and running timeout failures.
 */

import { execDb, ExecutionSession } from "./execution-db";

export class ExecutionValidator {
  /**
   * Scans running jobs to detect stuck workflows, timeouts or deadlocks
   */
  public static scanStuckExecutionJobs(): string[] {
    const expiredSessionIds: string[] = [];
    const now = Date.now();

    Array.from(execDb.sessions.values()).forEach((sess) => {
      if (sess.state === "RUNNING") {
        const createdTime = new Date(sess.updatedAt).getTime();
        const maxThresholdMs = Math.max(sess.estimatedRuntimeMs * 1.5, 12000);

        // Check if runtime has exceeded estimated threshold plus fallback padding
        if (now - createdTime > maxThresholdMs) {
          expiredSessionIds.push(sess.id);
        }
      }
    });

    return expiredSessionIds;
  }

  /**
   * Evaluates if a given queue item is suffering from starvation (stayed in QUEUED state for > 60 seconds)
   */
  public static detectStarvation(): string[] {
    const starvedSessions: string[] = [];
    const now = Date.now();

    Array.from(execDb.sessions.values()).forEach((sess) => {
      if (sess.state === "QUEUED") {
        const waitTime = now - new Date(sess.updatedAt).getTime();
        if (waitTime > 60000) {
          starvedSessions.push(sess.id);
        }
      }
    });

    return starvedSessions;
  }
}
