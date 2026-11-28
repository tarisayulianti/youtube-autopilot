/**
 * @file reliability-engine.ts
 * @description Orchestrates the various reliability scoring engines to produce a unified reliability profile.
 *
 * HONESTY (K4): a sub-score is `null` when its input was never measured
 * (unknown latency, unknown clock drift, unknown duplicates, no variance
 * history) instead of a value derived from Math.random(). Freshness is still
 * computed: it derives from the real last-sync time (never synced -> 0).
 * Confidence is `null` when any component score is unknown.
 */

import { ConfidenceEngine } from "./confidence-engine";
import { FreshnessEngine } from "./freshness-engine";
import { ConsistencyEngine } from "./consistency-engine";
import { IntegrityEngine } from "./integrity-engine";
import { QualityEngine } from "./quality-engine";

export interface ReliabilityProfile {
  connectorId: string;
  confidenceScore: number | null;
  freshnessScore: number;
  latencyScore: number | null;
  completenessScore: number | null;
  consistencyScore: number | null;
  integrityScore: number | null;
  availability: number;
  schemaVersion: string;
  clockDriftMs: number | null;
  duplicateCount: number | null;
  missingDataCount: number | null;
  lastEvaluatedAt: string;
}

export class ReliabilityEngine {
  public static evaluateConnector(
    connectorId: string,
    lastSyncTime: string | null,
    syncIntervalMs: number,
    latencyMs: number | null,
    targetLatencyMs: number,
    missingFields: number | null,
    totalFields: number,
    variances: number[] | null,
    clockDriftMs: number | null,
    duplicateCount: number | null,
    schemaMismatch: boolean,
    availability: number
  ): ReliabilityProfile {
    const freshnessScore = FreshnessEngine.calculate(lastSyncTime, syncIntervalMs);
    const latencyScore =
      latencyMs === null ? null : QualityEngine.calculateLatencyScore(latencyMs, targetLatencyMs);
    const completenessScore =
      missingFields === null ? null : QualityEngine.calculateCompleteness(missingFields, totalFields);
    const consistencyScore =
      variances === null || variances.length === 0
        ? null // no variance history: unknown, NOT perfect (was 1.0)
        : ConsistencyEngine.calculate(variances);
    const integrityScore =
      clockDriftMs === null || duplicateCount === null
        ? null
        : IntegrityEngine.calculate(clockDriftMs, duplicateCount, schemaMismatch);

    const confidenceScore =
      latencyScore === null ||
      completenessScore === null ||
      consistencyScore === null ||
      integrityScore === null
        ? null
        : ConfidenceEngine.calculate(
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
