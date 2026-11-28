/**
 * @file execution-supervisor.ts
 * @description Supervisor module that continuously oversees running jobs, detects issues, and triggers recoveries.
 */

import { execDb, ExecutionEvent } from "./execution-db";
import { ExecutionValidator } from "./execution-validator";
import { ExecutionRecovery } from "./execution-recovery";

export class ExecutionSupervisor {
  /**
   * Supervise and evaluate system sanity, taking active corrective actions
   */
  public static overseeSanity() {
    // 1. Detect timed out or blocked running jobs
    const stuckJobs = ExecutionValidator.scanStuckExecutionJobs();
    stuckJobs.forEach((sessId) => {
      console.warn(`[ExecutionSupervisor] Stuck/timeout detected in session: ${sessId}. Initiating recovery.`);
      this.logEvent(sessId, "RECOVERING", "Supervisor detected process timeout/deadlock. Triggering recovery handlers.");
      ExecutionRecovery.recoverSession(sessId);
    });

    // 2. Detect starving queue elements
    const starvedJobs = ExecutionValidator.detectStarvation();
    starvedJobs.forEach((sessId) => {
      console.warn(`[ExecutionSupervisor] Starvation detected in session: ${sessId}. Elevating priority.`);
      const sess = execDb.sessions.get(sessId);
      if (sess) {
        sess.dispatchStrategy = "Emergency Override";
        sess.updatedAt = new Date().toISOString();
        this.logEvent(sessId, "QUEUED", "Supervisor detected queue starvation. Elevated dispatch strategy to Emergency Override.");
        execDb.sessions.set(sessId, sess);
      }
    });
  }

  private static logEvent(sessId: string, state: any, message: string) {
    const evt: ExecutionEvent = {
      id: `evt-sup-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sessionId: sessId,
      timestamp: new Date().toISOString(),
      state,
      message,
    };
    execDb.events.push(evt);
  }
}
