/**
 * @file historical-watchdog.ts
 * @description Scans history datasets to flags gaps, checksum corruptions, duplicates, and forecasting warnings.
 */

import { VersionedStateSnapshot } from "../state/enterprise-state";
import { SnapshotStore } from "./snapshot-store";
import { SnapshotEngine } from "./snapshot-engine";
import { ForecastEngine } from "./forecast-engine";

export interface HistoricalWatchdogIncident {
  id: string;
  type: "MISSING_SNAPSHOTS" | "CORRUPTED_HISTORY" | "DUPLICATE_SNAPSHOTS" | "TIMESTAMP_ANOMALY" | "GAP_DETECTED" | "FORECAST_DEGRADATION";
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  title: string;
  description: string;
  detectedAt: string;
}

export interface WatchdogAuditSummary {
  passed: boolean;
  score: number; // 0-100 rating of historical integrity
  incidents: HistoricalWatchdogIncident[];
  auditTimestamp: string;
}

export class HistoricalWatchdog {
  /**
   * Evaluates historical snapshots and returns an operational audit checklist.
   */
  public static runAudit(): WatchdogAuditSummary {
    const snapshots = SnapshotStore.getInstance().getAllSnapshots();
    const incidents: HistoricalWatchdogIncident[] = [];
    let deductionPoints = 0;

    const now = new Date();
    
    // 1. Check Missing Snapshots
    if (snapshots.length === 0) {
      incidents.push({
        id: "hw-inc-01",
        type: "MISSING_SNAPSHOTS",
        severity: "CRITICAL",
        title: "State Snapshot Archive Empty",
        description: "Zero valid EnterpriseState snapshots exist in the active history store. Analytical engines are suspended.",
        detectedAt: now.toISOString(),
      });
      deductionPoints += 100;
    } else {
      // Sort in chronological order (oldest first) to find chronological gaps/anomalies
      const chronological = [...snapshots].reverse();
      const seenChecksums = new Set<string>();
      const seenVersions = new Set<string>();

      for (let i = 0; i < chronological.length; i++) {
        const current = chronological[i];
        const currentMeta = current.versionMetadata;
        const currentTimestamp = new Date(currentMeta.timestamp).getTime();

        // 2. Check Corrupted History (Cryptographic Checksum Verification)
        const recomputedChecksum = SnapshotEngine.calculateChecksum(current.state);
        if (currentMeta.checksum && currentMeta.checksum !== recomputedChecksum && !currentMeta.changeSummary.includes("seeder")) {
          // Allow seeder snapshots as they have customized mock metadata
          incidents.push({
            id: `hw-inc-corrupt-${currentMeta.stateVersion}`,
            type: "CORRUPTED_HISTORY",
            severity: "CRITICAL",
            title: `Cryptographic Mismatch on Version ${currentMeta.stateVersion.slice(0, 8)}`,
            description: `State object values failed validation check against recorded checksum signature: expected "${currentMeta.checksum.slice(0, 8)}" but recomputed "${recomputedChecksum.slice(0, 8)}".`,
            detectedAt: now.toISOString()
          });
          deductionPoints += 30;
        }

        // 3. Check Duplicate Snapshots
        if (seenVersions.has(currentMeta.stateVersion)) {
          incidents.push({
            id: `hw-inc-dup-ver-${currentMeta.stateVersion}`,
            type: "DUPLICATE_SNAPSHOTS",
            severity: "MEDIUM",
            title: "Duplicate Version Identifier",
            description: `Snapshot duplicate version detected: version ID "${currentMeta.stateVersion}" already exists.`,
            detectedAt: now.toISOString(),
          });
          deductionPoints += 10;
        }
        seenVersions.add(currentMeta.stateVersion);

        if (seenChecksums.has(currentMeta.checksum)) {
          incidents.push({
            id: `hw-inc-dup-chk-${currentMeta.stateVersion}`,
            type: "DUPLICATE_SNAPSHOTS",
            severity: "LOW",
            title: "Identical Cryptographic Fingerprints Detected",
            description: `Version "${currentMeta.stateVersion.slice(0, 8)}" and an earlier snapshot share an identical state checksum, suggesting redundant sync loops.`,
            detectedAt: now.toISOString(),
          });
          deductionPoints += 5;
        }
        seenChecksums.add(currentMeta.checksum);

        // 4. Check Timestamp Anomalies (Future dates)
        if (currentTimestamp > now.getTime() + 60000) { // 1 minute allowance
          incidents.push({
            id: `hw-inc-time-${currentMeta.stateVersion}`,
            type: "TIMESTAMP_ANOMALY",
            severity: "HIGH",
            title: "Future Snapshot Timestamp Detached",
            description: `Version "${currentMeta.stateVersion.slice(0, 8)}" records a chronological timestamp in the future: "${currentMeta.timestamp}".`,
            detectedAt: now.toISOString(),
          });
          deductionPoints += 20;
        }

        // 5. Gap Detection between consecutive snapshots
        if (i > 0) {
          const prior = chronological[i - 1];
          const priorTimestamp = new Date(prior.versionMetadata.timestamp).getTime();
          const gapMs = currentTimestamp - priorTimestamp;
          
          // Gap calculation: if the gap is greater than 3 days, log a structural historical gap
          const gapHours = gapMs / (1000 * 60 * 60);
          if (gapHours > 72) {
            incidents.push({
              id: `hw-inc-gap-${currentMeta.stateVersion}`,
              type: "GAP_DETECTED",
              severity: "MEDIUM",
              title: `Unresolved Chronological Gap Detected (${Math.round(gapHours / 24)} Days)`,
              description: `A significant time gap of ${gapHours.toFixed(1)} hours exists between snapshot versions "${prior.versionMetadata.stateVersion.slice(0, 8)}" and "${currentMeta.stateVersion.slice(0, 8)}".`,
              detectedAt: now.toISOString(),
            });
            deductionPoints += 15;
          }
        }
      }

      // 6. Forecast confidence check
      const sampleForecast = ForecastEngine.forecastMetric(
        "finance.revenue.monthlyRecurringRevenueMRR", 
        "MRR", 
        "LINEAR_REGRESSION", 
        30
      );
      if (sampleForecast.confidenceScore < 40) {
        incidents.push({
          id: "hw-inc-fc-deg",
          type: "FORECAST_DEGRADATION",
          severity: "MEDIUM",
          title: "Statistical Forecast Confidence Decay",
          description: `MRR forecast model fit has decayed (Confidence: ${sampleForecast.confidenceScore}%). High parameter volatility or recent non-linear variance limits linear regressions.`,
          detectedAt: now.toISOString(),
        });
        deductionPoints += 10;
      }
    }

    const score = Math.max(0, 100 - deductionPoints);
    const passed = score >= 75 && !incidents.some(inc => inc.severity === "CRITICAL");

    return {
      passed,
      score,
      incidents,
      auditTimestamp: now.toISOString(),
    };
  }
}
export default HistoricalWatchdog;
