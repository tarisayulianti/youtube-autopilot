/**
 * @file optimization-runtime.ts
 * @description Drives the background loop for performance profiling and metrics auditing.
 */

import { OptimizationSupervisor } from "./optimization-supervisor";

export class OptimizationRuntime {
  private static intervalId: NodeJS.Timeout | null = null;

  /**
   * Starts the background evaluation loop (10-second ticks)
   */
  public static startRuntime() {
    if (this.intervalId) return;

    // Execute first tick
    this.executeRuntimeTick();

    this.intervalId = setInterval(() => {
      this.executeRuntimeTick();
    }, 10000);

    console.log("[OptimizationRuntime] Enterprise Optimization Intelligence background loop active.");
  }

  /**
   * Safely terminates the background optimization runtime
   */
  public static stopRuntime() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log("[OptimizationRuntime] Enterprise Optimization Intelligence loop stopped cleanly.");
    }
  }

  private static executeRuntimeTick() {
    try {
      OptimizationSupervisor.runSupervisionCycle();
    } catch (err) {
      console.error("[OptimizationRuntime] Error during optimization tick evaluation:", err);
    }
  }
}
