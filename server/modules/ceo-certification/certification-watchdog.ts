import { getCertificationDB, saveCertificationDB } from './certification-db.js';
import { runCertificationAudit } from './certification-engine.js';

/**
 * Certification Watchdog
 * Ensures that the system is periodically certified every 24 hours (or forced at startup/route requests)
 * to guard against performance regression, brain drift, memory degradation, twin drift and execution anomalies.
 */
export const CertificationWatchdog = {
  /**
   * evaluateRequired
   * Checks if a new background audit run is required based on historical timestamp criteria
   */
  evaluateRequired(): boolean {
    const db = getCertificationDB();
    if (!db.lastWatchdogRun) return true;

    const lastRunTime = new Date(db.lastWatchdogRun).getTime();
    const twentyFourHoursAgo = Date.now() - (3600000 * 24);

    return lastRunTime < twentyFourHoursAgo;
  },

  /**
   * triggerWatchdogAudit
   * Executes a timed watchdog review if criteria are satisfied or force parameter provided.
   */
  triggerWatchdogAudit(force: boolean = false): boolean {
    const db = getCertificationDB();
    if (this.evaluateRequired() || force) {
      console.log("[CEO Certification Watchdog]: Periodic 24-Hour automatic system-wide audit running...");
      
      try {
        runCertificationAudit('automatic_watchdog');
        
        // Update database watchdog timestamp
        const freshDb = getCertificationDB();
        freshDb.lastWatchdogRun = new Date().toISOString();
        saveCertificationDB(freshDb);
        return true;
      } catch (err) {
        console.warn("[CEO Certification Watchdog]: Failed performing periodic system level audits:", err);
        return false;
      }
    }
    return false;
  }
};
