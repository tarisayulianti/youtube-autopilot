/**
 * @file optimization-analyzer.ts
 * @description Analyzes performance profiles to detect systemic inefficiencies or resource bottle-necks.
 */

import { PerformanceProfile } from "./optimization-db";

export interface AnalyzedInefficiency {
  subsystem: string;
  metric: string;
  currentValue: number;
  thresholdValue: number;
  urgency: "LOW" | "MEDIUM" | "HIGH";
  description: string;
}

export class OptimizationAnalyzer {
  /**
   * Scans a PerformanceProfile to flag specific anomalies or performance bottle-necks
   */
  public static analyzeProfile(profile: PerformanceProfile): AnalyzedInefficiency[] {
    const findings: AnalyzedInefficiency[] = [];

    // 1. Analyze Gemini Latency (> 1900ms is considered elevated)
    // HONESTY (K4): null = not measured -> no finding (was compared against
    // fabricated profiler values; null > 1900 is false in JS but the guard
    // keeps the intent explicit and type-safe).
    if (profile.geminiLatencyMs !== null && profile.geminiLatencyMs > 1900) {
      findings.push({
        subsystem: "Gemini Orchestration Pipeline",
        metric: "Gemini API Latency",
        currentValue: profile.geminiLatencyMs,
        thresholdValue: 1900,
        urgency: "MEDIUM",
        description: "Gemini response times have exceeded the optimal 1.9s performance ceiling.",
      });
    }

    // 2. Analyze Queue Congestion (> 0.18 ratio)
    if (profile.queueCongestionRatio !== null && profile.queueCongestionRatio > 0.18) {
      findings.push({
        subsystem: "Execution Priority Queue",
        metric: "Queue Congestion Ratio",
        currentValue: profile.queueCongestionRatio,
        thresholdValue: 0.18,
        urgency: "HIGH",
        description: "Task prioritization congestion exceeds acceptable threshold bounds, causing execution queues to stall.",
      });
    }

    // 3. CPU Utilization (exceeding 48.0% base)
    if (profile.cpuUtilizationPercent !== null && profile.cpuUtilizationPercent > 48.0) {
      findings.push({
        subsystem: "Core Container Scheduler",
        metric: "CPU Utilization",
        currentValue: profile.cpuUtilizationPercent,
        thresholdValue: 48.0,
        urgency: "MEDIUM",
        description: "Increased CPU utilization. High multi-task concurrency warrants resource optimization rebalancing.",
      });
    }

    // 4. FFmpeg rendering speed (< 26 fps is sluggish)
    if (profile.ffmpegRenderingSpeedFps !== null && profile.ffmpegRenderingSpeedFps < 26.0) {
      findings.push({
        subsystem: "FFmpeg Rendering Engine",
        metric: "Transcoding Speed (FPS)",
        currentValue: profile.ffmpegRenderingSpeedFps,
        thresholdValue: 26.0,
        urgency: "LOW",
        description: "Sluggish media rendering throughput. Frame serialization timing is sub-optimal.",
      });
    }

    return findings;
  }
}
