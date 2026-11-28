/**
 * @file executive-confidence-engine.ts
 * @description Calculates recommendation confidence strictly using mathematical basis.
 */

export class ExecutiveConfidenceEngine {
  public static calculateConfidence(
    similarityScore: number, 
    historicalSuccessRate: number, 
    sampleSize: number
  ): number {
    // Base confidence is bounded by how similar the current situation is to the historical one
    const baseConfidence = similarityScore * historicalSuccessRate;

    // Apply a penalty for small sample sizes using a logarithmic asymptotic curve
    // E.g. sampleSize 1 = high penalty, sampleSize 30 = negligible penalty
    const sampleSizeFactor = Math.min(1.0, Math.log10(sampleSize + 1) / Math.log10(30));

    const finalConfidence = baseConfidence * sampleSizeFactor;
    
    return Math.max(0, Math.min(1.0, finalConfidence));
  }
}
