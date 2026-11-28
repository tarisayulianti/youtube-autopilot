/**
 * @file telemetry-orchestrator.ts
 * @description Ingestion pipeline orchestrator coordinating validation, normalization, state updating, and dispatching.
 */

import { TelemetryEnvelope } from "../../connectors/core/telemetry-envelope";
import { TelemetryValidator } from "./telemetry-validator";
import { TelemetryNormalizer } from "./telemetry-normalizer";
import { TelemetryWatchdog } from "./telemetry-watchdog";
import { TelemetryDispatcher } from "./telemetry-dispatcher";
import { TelemetryHealth } from "./telemetry-health";
import { TelemetryBus } from "./telemetry-bus";

export class TelemetryOrchestrator {
  /**
   * Orchestrates the complete pipeline execution flow for an incoming telemetry event.
   * 
   * Pipeline Steps:
   * 1. Connector Emits Telemetry Envelope
   * 2. Schema Validation (Structural and numerical checks)
   * 3. Anomaly & Threat Audit (Watchdog evaluations)
   * 4. Normalization (Schema mapping to standard Enterprise Entities)
   * 5. Quality Validation (Multidimensional scoring)
   * 6. Enterprise State Update (Atomic recalculation)
   * 7. Event Dispatching (Topic publishing to subscribers)
   * 8. AI CEO Modules notification
   */
  public static async ingest(envelope: TelemetryEnvelope): Promise<TelemetryEnvelope> {
    const startTime = Date.now();
    const connectorId = envelope?.connector || "unknown";

    try {
      // Step 1: Schema & Type Validation
      const validationResult = TelemetryValidator.validate(envelope);
      
      // Step 2: Anomaly and Rate Watchdog Audit
      TelemetryWatchdog.evaluate(envelope, validationResult);

      if (!validationResult.isValid) {
        // Log failure details
        const errorsStr = validationResult.errors.join("; ");
        
        // Record failed ingestion event
        const defaultQuality = {
          overallScore: 0.0,
          freshness: 0.0,
          confidence: 0.0,
          completeness: 0.0,
          latency: 0.0,
          integrity: 0.0,
          originTrust: 0.0
        };
        TelemetryHealth.recordIngest(connectorId, Date.now() - startTime, defaultQuality, false);

        // Notify error subscribers
        TelemetryDispatcher.publish("telemetry.error", {
          ...envelope,
          payload: { error: "Validation failure", details: validationResult.errors },
          metadata: { ...envelope?.metadata, schemaVersion: "error" }
        });

        throw new Error(`Telemetry pipeline validation failed: ${errorsStr}`);
      }

      // Mark this message ID as processed successfully
      TelemetryValidator.trackMessageId(envelope.id);

      // Step 3: Quality Validation & Scoring
      const qualityReport = TelemetryHealth.evaluateQuality(envelope, validationResult.warnings.length);

      // Enrich envelope with calculated quality metrics
      if (!envelope.quality) {
        envelope.quality = {
          confidence: qualityReport.confidence,
          freshness: qualityReport.freshness,
          latencyMs: Date.now() - startTime,
          isCached: false,
        };
      } else {
        envelope.quality.confidence = qualityReport.confidence;
        envelope.quality.freshness = qualityReport.freshness;
        envelope.quality.latencyMs = Date.now() - startTime;
      }

      // Step 4: Normalization (Translate to canonical Enterprise Entity models)
      const normalizedEntity = TelemetryNormalizer.normalize(envelope, qualityReport.overallScore);

      // Step 5: Enterprise State Update (Only the Telemetry Bus can trigger mutations)
      const updatedState = TelemetryBus.getInstance().updateEnterpriseState([normalizedEntity]);

      // Step 6: Dispatch Event & Broadcast State Change
      // Publish event to generic topic
      TelemetryDispatcher.publish("telemetry.event", envelope);
      // Publish to connector-specific topic
      TelemetryDispatcher.publish(`telemetry.${connectorId}`, envelope);
      // Publish updated state notification
      TelemetryDispatcher.publish("telemetry.state_updated", {
        id: `evt_state_${Date.now()}`,
        timestamp: new Date().toISOString(),
        source: "telemetry_bus",
        connector: "system",
        version: "1.0.0",
        quality: { confidence: 1.0, freshness: 1.0, latencyMs: Date.now() - startTime, isCached: false },
        payload: updatedState,
        metadata: { schemaVersion: "1.0.0", correlationId: envelope.metadata?.correlationId || "sys" }
      });

      // Step 7: Record processing metrics
      const latencyMs = Date.now() - startTime;
      TelemetryHealth.recordIngest(connectorId, latencyMs, qualityReport, true);

      return envelope;
    } catch (err: any) {
      console.warn(`TelemetryOrchestrator pipeline crash: ${err.message}`);
      throw err;
    }
  }

  /**
   * Periodically triggered routine evaluating system health constraints (e.g. staleness).
   */
  public static runBackgroundAudit(): void {
    TelemetryWatchdog.performStalenessAudit();
  }
}
