import { getRealityDB, saveRealityDB } from './reality-db.js';
import { runRealityValidationAudit } from './reality-engine.js';

export const RealityWatchdog = {
  /**
   * evaluateRequired
   * Checks if a new watchdog pass is due (every 12 hours)
   */
  evaluateRequired(): boolean {
    const db = getRealityDB();
    if (!db.lastWatchdogRun) return true;

    const lastRunTime = new Date(db.lastWatchdogRun).getTime();
    const twelveHoursAgo = Date.now() - (3600000 * 12);

    return lastRunTime < twelveHoursAgo;
  },

  /**
   * runWatchdogAudit
   * Executes scheduled reality validation checks
   */
  runWatchdogAudit(force: boolean = false): boolean {
    const db = getRealityDB();
    if (this.evaluateRequired() || force) {
      console.log("[Reality Validation Watchdog]: Executing 12-Hour automatic closed-loop actuals sync...");
      try {
        runRealityValidationAudit();

        const freshDb = getRealityDB();
        freshDb.lastWatchdogRun = new Date().toISOString();
        saveRealityDB(freshDb);
        return true;
      } catch (err) {
        console.warn("[Reality Validation Watchdog]: Failed compiling dynamic closed-loop actuals:", err);
        return false;
      }
    }
    return false;
  }
};
