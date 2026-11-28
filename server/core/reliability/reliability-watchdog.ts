/**
 * @file reliability-watchdog.ts
 * @description Monitors reliability profiles and generates incidents.
 */

import { ReliabilityProfile } from "./reliability-engine";

export interface ReliabilityIncident {
  id: string;
  connectorId: string;
  type: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message: string;
  timestamp: string;
}

export class ReliabilityWatchdog {
  private static incidents: ReliabilityIncident[] = [];

  public static audit(profile: ReliabilityProfile): ReliabilityIncident[] {
    const newIncidents: ReliabilityIncident[] = [];
    const timestamp = new Date().toISOString();

    if (profile.freshnessScore < 0.2) {
      newIncidents.push({
        id: `inc_freshness_${profile.connectorId}_${Date.now()}`,
        connectorId: profile.connectorId,
        type: "STALE_DATA",
        severity: profile.freshnessScore === 0 ? "CRITICAL" : "HIGH",
        message: `Stale data detected for ${profile.connectorId}. Freshness score: ${profile.freshnessScore.toFixed(2)}`,
        timestamp,
      });
    }

    // Null scores mean "not measured" — they must not trigger incidents
    // (null < 0.5 coerces to true in JS, which would fabricate incidents).
    if (profile.integrityScore !== null && profile.integrityScore < 0.5) {
      newIncidents.push({
        id: `inc_integrity_${profile.connectorId}_${Date.now()}`,
        connectorId: profile.connectorId,
        type: "INTEGRITY_COMPROMISED",
        severity: "HIGH",
        message: `Integrity compromised for ${profile.connectorId}. Clock drift or schema mismatch detected.`,
        timestamp,
      });
    }
    
    if (profile.confidenceScore !== null && profile.confidenceScore < 0.6) {
      newIncidents.push({
        id: `inc_confidence_${profile.connectorId}_${Date.now()}`,
        connectorId: profile.connectorId,
        type: "LOW_CONFIDENCE",
        severity: "MEDIUM",
        message: `Low overall confidence score for ${profile.connectorId}: ${profile.confidenceScore.toFixed(2)}`,
        timestamp,
      });
    }

    this.incidents = [...newIncidents, ...this.incidents].slice(0, 100);
    return newIncidents;
  }

  public static getIncidents(): ReliabilityIncident[] {
    return [...this.incidents];
  }

  public static getIncidentsByConnector(connectorId: string): ReliabilityIncident[] {
    return this.incidents.filter(i => i.connectorId === connectorId);
  }
}
