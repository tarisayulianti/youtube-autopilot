import { aggregateOptimizationCandidates } from '../strategy-orchestrator/candidate-aggregation-engine.js';

export interface StrategicConfidenceScorecard {
  candidateId: string;
  historicalFidelityFactor: number;
  sandboxAccuracyFactor: number;
  learningConvergenceFactor: number; // meta-learning rate
  overallStrategicConfidence: number; // 0-100 rating
}

/**
 * Calculates strategic confidence scores by compiling historical fidelity,
 * sandbox model precision, and meta-learning reward rates.
 */
export function calculateStrategicConfidence(): StrategicConfidenceScorecard[] {
  const aggregated = aggregateOptimizationCandidates();

  return aggregated.map(agg => {
    const historicalFidelityFactor = agg.outcomeValidation.historicalFidelityPct;
    const sandboxAccuracyFactor = agg.sandboxTelemetry.accuracyScore;
    
    // Meta learning reward conversion (scaled: offset reward rate [-1 to +1] into absolute space 50-100)
    const rawReward = agg.metaLearning.metaRewardRate;
    const learningConvergenceFactor = Math.round(75 + rawReward * 20);

    // Multi-dimensional weighted average: Historical: 35%, Sandbox: 35%, Convergence: 30%
    const overallStrategicConfidence = Math.round(
      historicalFidelityFactor * 0.35 +
      sandboxAccuracyFactor * 0.35 +
      learningConvergenceFactor * 0.30
    );

    return {
      candidateId: agg.candidate.candidateId,
      historicalFidelityFactor,
      sandboxAccuracyFactor,
      learningConvergenceFactor,
      overallStrategicConfidence
    };
  });
}
