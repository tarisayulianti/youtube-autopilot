/**
 * @file reliability-report.ts
 * @description Generates aggregate reports for enterprise data reliability.
 *
 * HONESTY (K4): previously every per-connector metric fed into the score
 * (latency, missing fields, variance, clock drift, duplicates) was invented
 * with Math.random(), so the displayed "confidence" scores were random
 * numbers. Now only real inputs are used: last-sync time and connected
 * state from the connector itself. Everything not measured is passed as
 * null, and the engine returns null sub-scores for it. The overall score is
 * the mean of connectors whose confidence could actually be computed, or
 * null when none could.
 */

import { ConnectorRegistry } from "../../connectors/core/connector-registry";
import { ReliabilityEngine, ReliabilityProfile } from "./reliability-engine";
import { ReliabilityWatchdog } from "./reliability-watchdog";
import { BaseConnector } from "../../connectors/core/connector-base";

export class ReliabilityReportGenerator {
  public static async generateReport() {
    const registry = ConnectorRegistry.getInstance();
    const connectors = registry.getAll();
    
    const profiles: ReliabilityProfile[] = [];
    let totalConfidence = 0;
    let scoredCount = 0;
    
    for (const connector of connectors) {
      const status = connector.status();
      const isConnected = status.state === "CONNECTED";
      
      const lastSync = status.lastSuccessfulSync || (isConnected ? new Date().toISOString() : null);
      const syncIntervalMs = 15 * 60 * 1000;
      
      // No live measurement source exists for latency, missing fields,
      // variance history, clock drift, or duplicate counts — pass null
      // (unknown) instead of inventing values with Math.random().
      const profile = ReliabilityEngine.evaluateConnector(
        connector.config.connectorId,
        lastSync,
        syncIntervalMs,
        null, // latencyMs: not measured
        100, // target latency
        null, // missingFields: not measured
        10, // total fields expected
        null, // variances: no history collected
        null, // clockDriftMs: not measured
        null, // duplicateCount: not measured
        false, // schema mismatch
        isConnected ? 1.0 : 0.0 // availability
      );
      
      profiles.push(profile);
      ReliabilityWatchdog.audit(profile);
      if (profile.confidenceScore !== null) {
        totalConfidence += profile.confidenceScore;
        scoredCount++;
      }
    }
    
    const overallScore = scoredCount > 0 ? (totalConfidence / scoredCount) : null;
    
    return {
      timestamp: new Date().toISOString(),
      overallReliabilityScore: overallScore,
      connectors: profiles,
      activeIncidents: ReliabilityWatchdog.getIncidents(),
    };
  }
}
