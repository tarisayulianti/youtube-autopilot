/**
 * @file telemetry-health.ts
 * @description Ingestion Quality Assessor and health reporter for the Telemetry Bus.
 */

import { TelemetryEnvelope } from "../../connectors/core/telemetry-envelope";

export interface TelemetryQualityReport {
  overallScore: number; // 0.00 to 1.00
  freshness: number;    // 0.00 to 1.00
  confidence: number;   // 0.00 to 1.00
  completeness: number; // 0.00 to 1.00
  latency: number;      // 0.00 to 1.00
  integrity: number;    // 0.00 to 1.00
  originTrust: number;  // 0.00 to 1.00
}

export interface TelemetryHealthReport {
  status: "HEALTHY" | "DEGRADED" | "UNHEALTHY";
  uptimeSeconds: number;
  totalEventsProcessed: number;
  successfulIngests: number;
  failedIngests: number;
  averageQualityScore: number;
  latencyAvgMs: number;
  faultRatePercent: number;
  timestamp: string;
}

export interface TelemetryStats {
  connectorVolume: Record<string, number>;
  averageLatencyPerConnector: Record<string, number>;
  qualityAverages: {
    overall: number;
    freshness: number;
    confidence: number;
    completeness: number;
    latency: number;
    integrity: number;
    originTrust: number;
  };
}

export class TelemetryHealth {
  private static bootTime = Date.now();
  private static totalProcessed = 0;
  private static successfulCount = 0;
  private static failedCount = 0;
  
  // Running totals for calculating averages
  private static totalLatencyMs = 0;
  private static qualitySums = {
    overall: 0,
    freshness: 0,
    confidence: 0,
    completeness: 0,
    latency: 0,
    integrity: 0,
    originTrust: 0,
  };

  private static connectorCounts: Record<string, number> = {};
  private static connectorLatencies: Record<string, number[]> = {};

  /**
   * Evaluates the multi-dimensional quality score of a telemetry envelope.
   */
  public static evaluateQuality(envelope: TelemetryEnvelope, errorsCount: number): TelemetryQualityReport {
    const now = Date.now();
    const connector = String(envelope.connector).toLowerCase();

    // 1. Freshness Score (1.0 brand new, decays over 24 hours to 0.0)
    let freshness = 1.0;
    if (envelope.timestamp) {
      const eventTime = new Date(envelope.timestamp).getTime();
      if (!isNaN(eventTime)) {
        const ageMs = Math.max(0, now - eventTime);
        const oneDayMs = 24 * 60 * 60 * 1000;
        freshness = Math.max(0, 1 - (ageMs / oneDayMs));
      }
    }

    // 2. Confidence Score (based on validation issues; deduct 0.25 per issue)
    const confidence = Math.max(0, 1 - (errorsCount * 0.25));

    // 3. Completeness Score (ratio of non-null/non-blank fields in payload)
    let completeness = 1.0;
    const payload = envelope.payload;
    if (payload && typeof payload === "object") {
      const keys = Object.keys(payload);
      if (keys.length > 0) {
        let emptyFields = 0;
        for (const k of keys) {
          const val = payload[k];
          if (val === undefined || val === null || val === "" || (typeof val === "number" && isNaN(val))) {
            emptyFields++;
          }
        }
        completeness = Math.max(0, 1 - (emptyFields / keys.length));
      } else {
        completeness = 0.0;
      }
    } else {
      completeness = 0.0;
    }

    // 4. Latency Score (1.0 for <= 100ms processing, decaying down to 0.0 at 10 seconds)
    const latencyMs = envelope.quality?.latencyMs || 0;
    let latency = 1.0;
    if (latencyMs > 100) {
      latency = Math.max(0, 1 - ((latencyMs - 100) / 9900));
    }

    // 5. Integrity Score (checks if vital tracking attributes like ID and schema version are present and valid)
    let integrity = 1.0;
    if (!envelope.id || !envelope.version || !envelope.source) {
      integrity -= 0.5;
    }
    if (errorsCount > 0) {
      integrity -= 0.25;
    }
    integrity = Math.max(0, integrity);

    // 6. Origin Trust (higher score for registered or highly secure systems)
    let originTrust = 0.8; // default
    const trustedConnectors = ["youtube", "stripe", "google", "cloudflare", "github", "google_analytics", "ga4"];
    if (trustedConnectors.some(trusted => connector.includes(trusted))) {
      originTrust = 1.0; // fully authenticated integration
    }

    // Combined overall telemetry quality score (simple average of dimensions)
    const overallScore = parseFloat(
      ((freshness + confidence + completeness + latency + integrity + originTrust) / 6).toFixed(4)
    );

    return {
      overallScore,
      freshness,
      confidence,
      completeness,
      latency,
      integrity,
      originTrust,
    };
  }

  /**
   * Tracks and records real-time ingestion statistics.
   */
  public static recordIngest(
    connectorId: string, 
    latencyMs: number, 
    quality: TelemetryQualityReport, 
    success: boolean
  ): void {
    this.totalProcessed++;
    if (success) {
      this.successfulCount++;
      this.totalLatencyMs += latencyMs;
      
      // Update sums
      this.qualitySums.overall += quality.overallScore;
      this.qualitySums.freshness += quality.freshness;
      this.qualitySums.confidence += quality.confidence;
      this.qualitySums.completeness += quality.completeness;
      this.qualitySums.latency += quality.latency;
      this.qualitySums.integrity += quality.integrity;
      this.qualitySums.originTrust += quality.originTrust;

      // Update connector metrics
      this.connectorCounts[connectorId] = (this.connectorCounts[connectorId] || 0) + 1;
      if (!this.connectorLatencies[connectorId]) {
        this.connectorLatencies[connectorId] = [];
      }
      this.connectorLatencies[connectorId].push(latencyMs);
      if (this.connectorLatencies[connectorId].length > 100) {
        this.connectorLatencies[connectorId].shift(); // bound cache size
      }
    } else {
      this.failedCount++;
    }
  }

  /**
   * Computes and returns the overall system health assessment.
   */
  public static getHealthReport(): TelemetryHealthReport {
    const faultRatePercent = this.totalProcessed > 0 ? parseFloat(((this.failedCount / this.totalProcessed) * 100).toFixed(2)) : 0.0;
    const avgQuality = this.successfulCount > 0 ? parseFloat((this.qualitySums.overall / this.successfulCount).toFixed(4)) : 1.0;
    const avgLatency = this.successfulCount > 0 ? parseFloat((this.totalLatencyMs / this.successfulCount).toFixed(2)) : 0.0;

    let status: "HEALTHY" | "DEGRADED" | "UNHEALTHY" = "HEALTHY";
    if (faultRatePercent > 15.0 || avgQuality < 0.70) {
      status = "UNHEALTHY";
    } else if (faultRatePercent > 5.0 || avgQuality < 0.85) {
      status = "DEGRADED";
    }

    return {
      status,
      uptimeSeconds: Math.floor((Date.now() - this.bootTime) / 1000),
      totalEventsProcessed: this.totalProcessed,
      successfulIngests: this.successfulCount,
      failedIngests: this.failedCount,
      averageQualityScore: avgQuality,
      latencyAvgMs: avgLatency,
      faultRatePercent,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Computes and returns comprehensive data streaming analytics.
   */
  public static getStatistics(): TelemetryStats {
    const connectorVolume: Record<string, number> = { ...this.connectorCounts };
    const averageLatencyPerConnector: Record<string, number> = {};

    for (const [cid, latencies] of Object.entries(this.connectorLatencies)) {
      if (latencies.length > 0) {
        const sum = latencies.reduce((a, b) => a + b, 0);
        averageLatencyPerConnector[cid] = parseFloat((sum / latencies.length).toFixed(2));
      } else {
        averageLatencyPerConnector[cid] = 0;
      }
    }

    const n = this.successfulCount || 1;

    return {
      connectorVolume,
      averageLatencyPerConnector,
      qualityAverages: {
        overall: parseFloat((this.qualitySums.overall / n).toFixed(4)),
        freshness: parseFloat((this.qualitySums.freshness / n).toFixed(4)),
        confidence: parseFloat((this.qualitySums.confidence / n).toFixed(4)),
        completeness: parseFloat((this.qualitySums.completeness / n).toFixed(4)),
        latency: parseFloat((this.qualitySums.latency / n).toFixed(4)),
        integrity: parseFloat((this.qualitySums.integrity / n).toFixed(4)),
        originTrust: parseFloat((this.qualitySums.originTrust / n).toFixed(4)),
      },
    };
  }

  /**
   * Resets active counters (useful for testing).
   */
  public static resetStats(): void {
    this.totalProcessed = 0;
    this.successfulCount = 0;
    this.failedCount = 0;
    this.totalLatencyMs = 0;
    this.qualitySums = {
      overall: 0,
      freshness: 0,
      confidence: 0,
      completeness: 0,
      latency: 0,
      integrity: 0,
      originTrust: 0,
    };
    this.connectorCounts = {};
    this.connectorLatencies = {};
    this.bootTime = Date.now();
  }
}
