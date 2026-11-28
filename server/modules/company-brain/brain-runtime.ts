/**
 * @file brain-runtime.ts
 * @description Background ticker that periodically triggers Company Brain cognitive cycles.
 */

import { companyBrainEngine } from "./brain-engine";

export class CompanyBrainRuntime {
  private static ticker: NodeJS.Timeout | null = null;
  private static isRunning = false;

  public static start(intervalMs = 12000) {
    if (this.isRunning) return;
    this.isRunning = true;

    console.log("[Company Brain Runtime] Supreme cognitive daemon activated.");

    this.ticker = setInterval(async () => {
      try {
        await companyBrainEngine.executeCognitiveCycle();
      } catch (err) {
        console.error("[Company Brain Runtime] Critical failure in cognitive cycle:", err);
      }
    }, intervalMs);
  }

  public static stop() {
    if (this.ticker) {
      clearInterval(this.ticker);
      this.ticker = null;
    }
    this.isRunning = false;
    console.log("[Company Brain Runtime] Supreme cognitive daemon offline.");
  }
}
