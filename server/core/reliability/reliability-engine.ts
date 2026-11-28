/**
 * @file reliability-engine.ts
 * @description Orchestrates the various reliability scoring engines to produce a unified reliability profile.
 */

import { ConfidenceEngine } from "./confidence-engine";
import { FreshnessEngine } from "./freshness-engine";
import { ConsistencyEngine } from "./consistency-engine";
import { IntegrityEngine } from "./integrity-engine";
import { QualityEngine } from "./quality-engine";

export interface ReliabilityProfile {
  connectorId: string;
  confidenceScore: number;
  freshnessScore: number;
  latencyScore: number;
  completenessScore: number;
  consistencyScore: number;
  integrityScore: number;
  availability: number;
  schemaVersion: string;
  clockDriftMs: number;
  duplicateCount: number;
  missingDataCount: number;
  lastEvaluatedAt: string;
}

export class ReliabilityEngine {
  public static evaluateConnector(
    connectorId: string,
    lastSyncTime: string | null,
    syncIntervalMs: number,
    latencyMs: number,
    targetLatencyMs: number,
    missingFields: number,
    totalFields: number,
    variances: number[],
    clockDriftMs: number,
    duplicateCount: number,
    schemaMismatch: boolean,
    availability: number
  ): ReliabilityProfile {
    const freshnessScore = FreshnessEngine.calculate(lastSyncTime, syncIntervalMs);
    const latencyScore = QualityEngine.calculateLatencyScore(latencyMs, targetLatencyMs);
    const completenessScore = QualityEngine.calculateCompleteness(missingFields, totalFields);
    const consistencyScore = ConsistencyEngine.calculate(variances);
    const integrityScore = IntegrityEngine.calculate(clockDriftMs, duplicateCount, schemaMismatch);

    const confidenceScore = ConfidenceEngine.calculate(
      freshnessScore,
      latencyScore,
      completenessScore,
      consistencyScore,
      integrityScore
    );

    return {
      connectorId,
      confidenceScore,
      freshnessScore,
      latencyScore,
      completenessScore,
      consistencyScore,
      integrityScore,
      availability,
      schemaVersion: schemaMismatch ? "drifted" : "1.0",
      clockDriftMs,
      duplicateCount,
      missingDataCount: missingFields,
      lastEvaluatedAt: new Date().toISOString(),
    };
  }
}
