import { aggregateOptimizationCandidates } from '../strategy-orchestrator/candidate-aggregation-engine.js';
import { calculateStrategicConfidence } from './strategic-confidence-engine.js';
import { evaluateGovernanceAlignment } from './governance-alignment-engine.js';

export interface RankedRecommendation {
  candidateId: string;
  name: string;
  rank: number;
  weightedScore: number; // 0-100 score determining priority
  estimatedRoiPct: number;
  driftReductionPct: number;
}

/**
 * Computes sorting orders across target candidates using strict multivariant objective algorithms.
 */
export function rankRecommendations(): RankedRecommendation[] {
  const aggregated = aggregateOptimizationCandidates();
  const confidenceData = calculateStrategicConfidence();
  const alignmentData = evaluateGovernanceAlignment();

  const unsorted: RankedRecommendation[] = aggregated.map(agg => {
    const candidateId = agg.candidate.candidateId;
    const conf = confidenceData.find(c => c.candidateId === candidateId)?.overallStrategicConfidence || 75;
    const align = alignmentData.find(a => a.candidateId === candidateId)?.alignmentScore || 80;

    // Weight parameters: Yield (Compounding Gain) and drift reduction approximation
    const estimatedRoiPct = agg.sandboxTelemetry.simulatedCompoundingGainPct;
    // Map stability score (e.g. 94) to positive drift control
    const driftReductionPct = Math.round(agg.sandboxTelemetry.finalStabilityScore * 0.15);

    // Scoring formula: (Confidence * 30% + Alignment * 30% + ROI * 2x weight * 20% + DriftReduction * 20%)
    const weightedScore = Math.round(
      conf * 0.30 +
      align * 0.30 +
      Math.min(100, estimatedRoiPct * 3) * 0.20 +
      Math.min(100, driftReductionPct * 2) * 0.20
    );

    // Map pleasant user names dynamically based on the target module ID
    let candidateName = 'Dynamic Self-Optimization Candidate';
    if (candidateId === 'PC-RF-442') candidateName = 'Algorithmic Yield Controller';
    else if (candidateId === 'PC-PF-443') candidateName = 'Portfolio Drift Regulator';
    else if (candidateId === 'PC-EX-444') candidateName = 'Cohort Precision Calibrator';
    else if (candidateId === 'PC-ME-445') candidateName = 'Memory Deduplication Sweeper';

    return {
      candidateId,
      name: candidateName,
      rank: 99, // default placeholder, sorted next
      weightedScore,
      estimatedRoiPct,
      driftReductionPct
    };
  });

  // Sort descending by weighted score
  const sorted = unsorted.sort((a, b) => b.weightedScore - a.weightedScore);

  // Apply sequential ranking ranks
  return sorted.map((item, idx) => ({
    ...item,
    rank: idx + 1
  }));
}
