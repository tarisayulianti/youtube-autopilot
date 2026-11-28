/**
 * @file evolution-runtime.ts
 * @description Runs a continuous background ticker to periodically trigger the evolution analyzer.
 */

import { evolutionEngine } from "./evolution-engine";

export class EvolutionRuntime {
  private static ticker: NodeJS.Timeout | null = null;
  private static isRunning = false;

  public static start(intervalMs = 60000) {
    if (this.isRunning) return;
    this.isRunning = true;

    console.log("[Evolution Runtime] Background daemon initiated.");

    this.ticker = setInterval(async () => {
      try {
        await evolutionEngine.executeCycle();
      } catch (err) {
        console.error("[Evolution Runtime] Error executing background cycle:", err);
      }
    }, intervalMs);
  }

  public static stop() {
    if (this.ticker) {
      clearInterval(this.ticker);
      this.ticker = null;
    }
    this.isRunning = false;
    console.log("[Evolution Runtime] Background daemon stopped.");
  }
}
