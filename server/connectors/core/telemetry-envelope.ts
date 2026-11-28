/**
 * @file telemetry-envelope.ts
 * @description Defines the Standard Event Envelope for uniform data ingestion.
 */

export interface TelemetryEnvelopeQuality {
  /** Confidence score ranging from 0.00 (uncertain) to 1.00 (absolute) */
  confidence: number;
  /** Data freshness age index from 0.00 (stale) to 1.00 (realtime) */
  freshness: number;
  /** Latency of the ingestion process in milliseconds */
  latencyMs: number;
  /** Identifies if the payload is a cached fallback */
  isCached: boolean;
}

export interface TelemetryEnvelopeMetadata {
  schemaVersion: string;
  originatingIp?: string;
  correlationId: string;
  customParameters?: Record<string, any>;
}

export interface TelemetryEnvelope<TPayload = any> {
  /** Unique snapshot identifier (UUID v4) */
  id: string;
  /** ISO 8601 UTC timestamp of creation */
  timestamp: string;
  /** System source domain producing the event (e.g. 'sales', 'engineering') */
  source: string;
  /** Name of the connector that produced this metric (e.g. 'youtube_connector') */
  connector: string;
  /** Semantic version of the data schema */
  version: string;
  /** Operational telemetry quality indices */
  quality: TelemetryEnvelopeQuality;
  /** The normalized domain-specific payload */
  payload: TPayload;
  /** Trace and metadata headers */
  metadata: TelemetryEnvelopeMetadata;
}
