/**
 * @file enterprise-state-watchdog.ts
 * @description State transition monitoring watchdog. Logs and alerts on corruption, loop updates, and extreme health drops.
 */

import { EnterpriseState } from "./enterprise-state";
import { StateValidationResult } from "./enterprise-state-validator";

export interface StateWatchdogIncident {
  id: string;
  timestamp: string;
  category: 
    | "STATE_CORRUPTION" 
    | "LOOP_UPDATE_STORM" 
    | "DUPLICATE_MERGE" 
    | "OUT_OF_ORDER_TIMESTAMP" 
    | "SCHEMA_DRIFT" 
    | "CONFIDENCE_DEGRADATION";
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message: string;
}

export class EnterpriseStateWatchdog {
  private static incidents: StateWatchdogIncident[] = [];
  private static MAX_INCIDENTS_LIMIT = 500;

  // Sliding window timestamps for state updates
  private static updateTimestamps: number[] = [];
  private static UPDATE_STORM_THRESHOLD_COUNT = 15;
  private static UPDATE_STORM_WINDOW_MS = 5000; // 15 updates in 5 seconds

  /**
   * Scans state transactions to flag anomalies.
   */
  public static evaluate(
    current: EnterpriseState, 
    proposed: EnterpriseState, 
    validation: StateValidationResult
  ): void {
    const now = Date.now();
    this.updateTimestamps.push(now);
    // Trim sliding window
    this.updateTimestamps = this.updateTimestamps.filter(t => now - t <= this.UPDATE_STORM_WINDOW_MS);

    // 1. Loop Update Storm Detection
    if (this.updateTimestamps.length > this.UPDATE_STORM_THRESHOLD_COUNT) {
      this.raiseIncident({
        category: "LOOP_UPDATE_STORM",
        severity: "CRITICAL",
        message: `Loop update storm: detected ${this.updateTimestamps.length} state updates in ${this.UPDATE_STORM_WINDOW_MS / 1000}s, indicating a background reactive loop.`,
      });
    }

    // 2. Duplicate Merge Detection
    const hasDuplicateWarning = validation.warnings.some(w => w.includes("Identical state update"));
    if (hasDuplicateWarning) {
      this.raiseIncident({
        category: "DUPLICATE_MERGE",
        severity: "LOW",
        message: "Duplicate state merge: incoming payload produces no net metric change in EnterpriseState.",
      });
    }

    // 3. Out of Order Timestamps
    const hasStaleError = validation.errors.some(e => e.includes("Stale update"));
    if (hasStaleError) {
      this.raiseIncident({
        category: "OUT_OF_ORDER_TIMESTAMP",
        severity: "HIGH",
        message: `Out of order update: incoming state transaction timestamp is older than active state. Update blocked.`,
      });
    }

    // 4. Schema Drift Detection (e.g. checking dynamic feature adoption rates schema shape)
    if (current && proposed) {
      const curFeatures = Object.keys(current.product?.engagement?.featureAdoptionRates || {});
      const propFeatures = Object.keys(proposed.product?.engagement?.featureAdoptionRates || {});
      const hasAddedFeatures = propFeatures.some(f => !curFeatures.includes(f));
      if (hasAddedFeatures) {
        this.raiseIncident({
          category: "SCHEMA_DRIFT",
          severity: "MEDIUM",
          message: `Schema drift: Dynamic keys in featureAdoptionRates expanded from [${curFeatures.join(", ")}] to [${propFeatures.join(", ")}].`,
        });
      }
    }

    // 5. State Corruption (based on validator report)
    const structuralOrAnomalous = validation.errors.some(e => e.includes("Schema mismatch") || e.includes("Numerical anomaly"));
    if (structuralOrAnomalous) {
      this.raiseIncident({
        category: "STATE_CORRUPTION",
        severity: "CRITICAL",
        message: `State corruption attempt: ${validation.errors.join("; ")}`,
      });
    }

    // 6. Confidence/Health Degradation Detection
    // Only comparable when BOTH sides are measured: null means "no data
    // yet", not 0 — treating null as 0 used to raise a false
    // CONFIDENCE_DEGRADATION every time health went measured -> null.
    if (current && proposed && current.globalHealthScore != null && proposed.globalHealthScore != null) {
      const healthDrop = current.globalHealthScore - proposed.globalHealthScore;
      if (healthDrop > 0.15) { // Drop > 15% in a single update
        this.raiseIncident({
          category: "CONFIDENCE_DEGRADATION",
          severity: "HIGH",
          message: `Confidence degradation: Global health score plunged from ${current.globalHealthScore} to ${proposed.globalHealthScore} (drop of ${Math.round(healthDrop * 100)}%).`,
        });
      }
    }
  }

  /**
   * Registers a brand-new threat incident in the audit ledger.
   */
  private static raiseIncident(incident: Omit<StateWatchdogIncident, "id" | "timestamp">): void {
    const newIncident: StateWatchdogIncident = {
      id: `inc_state_${Math.floor(Math.random() * 1000000)}_${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...incident,
    };

    if (this.incidents.length >= this.MAX_INCIDENTS_LIMIT) {
      this.incidents.pop(); // Evict oldest
    }
    
    this.incidents.unshift(newIncident);
  }

  /**
   * Returns all logged incidents.
   */
  public static getIncidents(): StateWatchdogIncident[] {
    return [...this.incidents];
  }

  /**
   * Clears the watchdog incidents list.
   */
  public static clearIncidents(): void {
    this.incidents = [];
    this.updateTimestamps = [];
  }
}
