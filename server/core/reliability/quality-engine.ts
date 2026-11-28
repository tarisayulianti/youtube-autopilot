/**
 * @file quality-engine.ts
 * @description Evaluates the completeness and schema adherence of telemetry.
 */

export class QualityEngine {
  public static calculateCompleteness(
    missingFieldsCount: number,
    totalExpectedFields: number
  ): number {
    if (totalExpectedFields === 0) return 1.0;
    const score = 1.0 - (missingFieldsCount / totalExpectedFields);
    return Math.max(0, score);
  }

  public static calculateLatencyScore(latencyMs: number, targetLatencyMs: number): number {
    if (latencyMs <= targetLatencyMs) return 1.0;
    
    // Penalize latency that exceeds target
    const penalty = (latencyMs - targetLatencyMs) / targetLatencyMs;
    return Math.max(0, 1.0 - penalty * 0.5);
  }
}
