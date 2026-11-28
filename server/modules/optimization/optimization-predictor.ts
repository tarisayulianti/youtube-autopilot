/**
 * @file optimization-predictor.ts
 * @description Trend predictor analyzing performance metrics to anticipate system degradation risks.
 */

import { optDb } from "./optimization-db";

export interface DegradedMetricRisk {
  metric: string;
  predictedDegradationPercent: number;
  timeToBottleneckMinutes: number;
  riskFactor: "LOW" | "MEDIUM" | "HIGH";
}

export class OptimizationPredictor {
  /**
   * Forecasts metric drift and system strain over future 15-minute windows
   */
  public static forecastRisks(): DegradedMetricRisk[] {
    const profiles = optDb.profiles;
    // HONESTY (K4): with fewer than 2 profiles there is no trend to forecast.
    // Previously this returned a fabricated default risk (4.5% / 45 min).
    if (profiles.length < 2) {
      return [];
    }

    const latest = profiles[profiles.length - 1];
    const previous = profiles[profiles.length - 2];

    const risks: DegradedMetricRisk[] = [];

    // Analyze trend for Gemini Latency
    const geminiDrift =
      latest.geminiLatencyMs !== null && previous.geminiLatencyMs !== null
        ? latest.geminiLatencyMs - previous.geminiLatencyMs
        : null;
    if (geminiDrift !== null && geminiDrift > 0 && previous.geminiLatencyMs) {
      const pctIncrease = (geminiDrift / previous.geminiLatencyMs) * 100;
      risks.push({
        metric: "Gemini API Response Latency",
        predictedDegradationPercent: Number((pctIncrease * 4.5).toFixed(1)),
        timeToBottleneckMinutes: Math.max(12, Math.round(120 / (pctIncrease || 1))),
        riskFactor: pctIncrease > 3.0 ? "HIGH" : "MEDIUM",
      });
    }

    // Analyze trend for Queue Congestion
    const congestionDrift =
      latest.queueCongestionRatio !== null && previous.queueCongestionRatio !== null
        ? latest.queueCongestionRatio - previous.queueCongestionRatio
        : null;
    if (congestionDrift !== null && congestionDrift > 0) {
      risks.push({
        metric: "Priority Execution Dispatcher congestion",
        predictedDegradationPercent: Number((congestionDrift * 150).toFixed(1)),
        timeToBottleneckMinutes: Math.max(8, Math.round(15 / (congestionDrift || 0.1))),
        riskFactor: "HIGH",
      });
    }

    // HONESTY (K4): no generic baseline risk when nothing is degrading.
    // Previously this pushed a fabricated "Standard Container Context
    // Allocation" risk (1.2% / 90 min) so the list was never empty.
    return risks;
  }
}
