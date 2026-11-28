/**
 * @file planner-runtime.ts
 * @description Master non-blocking background thread engine coordinating planning, task scheduling, critic reviews, and replanning.
 */

import { planningDb } from "./planning-db";
import { PlannerEngine } from "./planner-engine";

export class PlannerRuntime {
  private static plannerTimer: NodeJS.Timeout | null = null;

  public static startRuntime(): void {
    if (this.plannerTimer) return;

    // Tick the planning evaluation loop every 6 seconds
    this.plannerTimer = setInterval(() => {
      this.runRuntimeTick();
    }, 6000);

    // Initial event logging inside planningDb history, or we can just console log
    console.log("[SERVER] Autonomous Multi-Agent Planning & Reasoning runtime STARTED.");
  }

  public static stopRuntime(): void {
    if (this.plannerTimer) {
      clearInterval(this.plannerTimer);
      this.plannerTimer = null;
    }
  }

  public static runRuntimeTick(): void {
    try {
      PlannerEngine.evaluateAllActivePlans();
    } catch (err) {
      console.error("[PLANNER_RUNTIME_ERROR] Error running planning evaluation cycle:", err);
    }
  }
}
export default PlannerRuntime;
