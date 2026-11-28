import { AggregatedCandidate } from './candidate-aggregation-engine.js';

export interface StrategyPriorityScorecard {
  candidateId: string;
  sourceModule: string;
  impactScore: number;            // 0-100
  urgencyScore: number;           // 0-100
  confidenceScore: number;         // 0-100 (from M.3)
  safetyScore: number;             // 0-100 (inversely proportional to veto risk & risk score)
  historicalSuccessScore: number;  // 0-100
  strategicAlignmentScore: number; // 0-100
  overallPriorityScore: number;    // 0-100 weighted aggregator
}

/**
 * Calculates priority scorecards for aggregated proposals.
 * Uses a weighted multi-criteria decision checklist.
 */
export function calculateStrategyPriorities(aggregated: AggregatedCandidate[]): StrategyPriorityScorecard[] {
  return aggregated.map(agg => {
    // 1. Impact Mapping
    let impactScore = 25;
    const tier = agg.candidate.expectedImpact.impactTier;
    if (tier === 'MEDIUM') impactScore = 50;
    else if (tier === 'HIGH') impactScore = 75;
    else if (tier === 'CRITICAL') impactScore = 100;

    // 2. Urgency Selection
    let urgencyScore = 40;
    if (agg.candidate.candidateId === 'PC-RF-442') {
      urgencyScore = 85; // High revenue gap urgency
    } else if (agg.candidate.candidateId === 'PC-PF-443') {
      urgencyScore = 90; // Drift corrections are highly urgent
    } else if (agg.candidate.candidateId === 'PC-EX-444') {
      urgencyScore = 70; // Latency correction is moderate urgency
    } else if (agg.candidate.candidateId === 'PC-ME-445') {
      urgencyScore = 55; // Minor duplications are low urgency
    }

    // 3. Confidence Score
    const confidenceScore = agg.candidate.confidenceScore;

    // 4. Safety calculation
    const safetyScore = 100 - agg.governanceLimits.vetoRiskScore;

    // 5. Historical Success Mapping
    const historicalSuccessScore = agg.outcomeValidation.historicalFidelityPct;

    // 6. Strategic Alignment
    const strategicAlignmentScore = agg.knowledgeConviction.structuralConvictionScore;

    // Overall Priority computation using clear strategic weights:
    // Impact: 25%, Urgency: 20%, Confidence: 15%, Safety: 15%, HistoricalSuccess: 15%, Alignment: 10%
    const weightedSum = 
      (impactScore * 0.25) +
      (urgencyScore * 0.20) +
      (confidenceScore * 0.15) +
      (safetyScore * 0.15) +
      (historicalSuccessScore * 0.15) +
      (strategicAlignmentScore * 0.10);

    const overallPriorityScore = Math.round(weightedSum * 10) / 10;

    return {
      candidateId: agg.candidate.candidateId,
      sourceModule: agg.candidate.sourceModule,
      impactScore,
      urgencyScore,
      confidenceScore,
      safetyScore,
      historicalSuccessScore,
      strategicAlignmentScore,
      overallPriorityScore
    };
  });
}
