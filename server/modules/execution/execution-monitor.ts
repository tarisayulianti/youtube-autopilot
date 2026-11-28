/**
 * @file execution-monitor.ts
 * @description Monitors queue sizes, tracking jobs, execution state integrity, and telemetry counters.
 */

import { execDb } from "./execution-db";

export class ExecutionMonitor {
  /**
   * Syncs general operational statistics across active states
   */
  public static updateIntegrityMetrics() {
    const sessions = Array.from(execDb.sessions.values());

    const completed = sessions.filter((s) => s.state === "COMPLETED").length;
    const failed = sessions.filter((s) => s.state === "FAILED").length;
    const running = sessions.filter((s) => s.state === "RUNNING").length;
    const queued = sessions.filter((s) => s.state === "QUEUED" || s.state === "READY").length;

    execDb.metrics.completedJobs = completed;
    execDb.metrics.failedJobs = failed;
    execDb.metrics.runningJobs = running;
    execDb.metrics.queueSize = queued;
  }
}
