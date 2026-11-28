/**
 * @file confidence-engine.ts
 * @description Evaluates the overall confidence score for a connector based on multiple signals.
 */

export class ConfidenceEngine {
  public static calculate(
    freshnessScore: number,
    latencyScore: number,
    completenessScore: number,
    consistencyScore: number,
    integrityScore: number
  ): number {
    // Weighted average of scores (0.0 to 1.0)
    const weights = {
      freshness: 0.25,
      latency: 0.15,
      completeness: 0.2,
      consistency: 0.2,
      integrity: 0.2,
    };

    const score = 
      (freshnessScore * weights.freshness) +
      (latencyScore * weights.latency) +
      (completenessScore * weights.completeness) +
      (consistencyScore * weights.consistency) +
      (integrityScore * weights.integrity);

    return Math.max(0, Math.min(1, score));
  }
}
