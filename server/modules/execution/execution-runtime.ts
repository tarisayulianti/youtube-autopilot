/**
 * @file execution-runtime.ts
 * @description Background loop driving the Autonomous Execution scheduler, supervisor, and telemetry ticks.
 */

import { execDb, ExecutionEvent } from "./execution-db";
import { ExecutionScheduler } from "./execution-scheduler";
import { ExecutionSupervisor } from "./execution-supervisor";
import { ExecutionTelemetry } from "./execution-telemetry";
import { ExecutionMonitor } from "./execution-monitor";

export class ExecutionRuntime {
  private static intervalId: NodeJS.Timeout | null = null;

  /**
   * Boots up the execution intelligence loop (6-second ticks)
   */
  public static startRuntime() {
    if (this.intervalId) return;

    // Initial tick
    this.executeRuntimeTick();

    this.intervalId = setInterval(() => {
      this.executeRuntimeTick();
    }, 6000);

    console.log("[ExecutionRuntime] Autonomous Execution loop started successfully.");
  }

  /**
   * Stops the background execution loop cleanly
   */
  public static stopRuntime() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log("[ExecutionRuntime] Autonomous Execution loop stopped cleanly.");
    }
  }

  /**
   * Executes a single evaluation tick across all execution domains
   */
  private static executeRuntimeTick() {
    try {
      // 1. Progress running sessions to completed state if their elapsed duration satisfies criteria
      const sessions = Array.from(execDb.sessions.values());
      sessions.forEach((sess) => {
        if (sess.state === "RUNNING") {
          sess.elapsedRuntimeMs += 2000;
          sess.updatedAt = new Date().toISOString();

          // Auto-complete job if elapsed matches or exceeds estimate
          if (sess.elapsedRuntimeMs >= sess.estimatedRuntimeMs) {
            sess.state = "COMPLETED";
            sess.updatedAt = new Date().toISOString();
            
            // Log completion event
            const evt: ExecutionEvent = {
              id: `evt-comp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              sessionId: sess.id,
              timestamp: new Date().toISOString(),
              state: "COMPLETED",
              message: "Execution completed successfully. Output artifacts written.",
            };
            execDb.events.push(evt);
          }
          execDb.sessions.set(sess.id, sess);
        }
      });

      // 2. Schedule and dispatch queued sessions
      ExecutionScheduler.processScheduledQueue();

      // 3. Supervise execution (timeout audits, starvation corrections)
      ExecutionSupervisor.overseeSanity();

      // 4. Sample CPU, Memory, and Token usage telemetry
      ExecutionTelemetry.gatherResourceTelemetry();

      // 5. Update overall integrity counters
      ExecutionMonitor.updateIntegrityMetrics();

    } catch (err) {
      console.error("[ExecutionRuntime] Runtime tick failed:", err);
    }
  }
}
