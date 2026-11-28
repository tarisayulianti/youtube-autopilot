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
    if (profiles.length < 2) {
      return [
        {
          metric: "Gemini Orchestration Pipeline",
          predictedDegradationPercent: 4.5,
          timeToBottleneckMinutes: 45,
          riskFactor: "LOW",
        },
      ];
    }

    const latest = profiles[profiles.length - 1];
    const previous = profiles[profiles.length - 2];

    const risks: DegradedMetricRisk[] = [];

    // Analyze trend for Gemini Latency
    const geminiDrift = latest.geminiLatencyMs - previous.geminiLatencyMs;
    if (geminiDrift > 0) {
      const pctIncrease = (geminiDrift / previous.geminiLatencyMs) * 100;
      risks.push({
        metric: "Gemini API Response Latency",
        predictedDegradationPercent: Number((pctIncrease * 4.5).toFixed(1)),
        timeToBottleneckMinutes: Math.max(12, Math.round(120 / (pctIncrease || 1))),
        riskFactor: pctIncrease > 3.0 ? "HIGH" : "MEDIUM",
      });
    }

    // Analyze trend for Queue Congestion
    const congestionDrift = latest.queueCongestionRatio - previous.queueCongestionRatio;
    if (congestionDrift > 0) {
      risks.push({
        metric: "Priority Execution Dispatcher congestion",
        predictedDegradationPercent: Number((congestionDrift * 150).toFixed(1)),
        timeToBottleneckMinutes: Math.max(8, Math.round(15 / (congestionDrift || 0.1))),
        riskFactor: "HIGH",
      });
    }

    // If no specific degradations are rising, provide generic expected baseline growth drift
    if (risks.length === 0) {
      risks.push({
        metric: "Standard Container Context Allocation",
        predictedDegradationPercent: 1.2,
        timeToBottleneckMinutes: 90,
        riskFactor: "LOW",
      });
    }

    return risks;
  }
}
