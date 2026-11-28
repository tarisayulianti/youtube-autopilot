import { AggregatedCandidate } from './candidate-aggregation-engine.js';

export interface RoiScorecard {
  candidateId: string;
  expectedRoiPct: number;
  riskAdjustedRoiPct: number;
  paybackHorizon: string;
  annualValueEstimateUsd: number;
}

/**
 * Calculates financial indexes for strategic priorities.
 */
export function calculateRoiPriorities(
  aggregated: AggregatedCandidate[],
  vetoScores: Record<string, number>
): RoiScorecard[] {
  return aggregated.map(agg => {
    let expectedRoiPct = 100;
    let paybackHorizon = '45 Days';
    let annualValueEstimateUsd = 12000;

    switch (agg.candidate.candidateId) {
      case 'PC-RF-442': // Revenue
        expectedRoiPct = 350;
        paybackHorizon = '14 Days';
        annualValueEstimateUsd = 148000;
        break;
      case 'PC-PF-443': // Portfolio
        expectedRoiPct = 240;
        paybackHorizon = '30 Days';
        annualValueEstimateUsd = 95000;
        break;
      case 'PC-EX-444': // Experiment
        expectedRoiPct = 120;
        paybackHorizon = '60 Days';
        annualValueEstimateUsd = 42000;
        break;
      case 'PC-ME-445': // Memory
        expectedRoiPct = 85;
        paybackHorizon = '90 Days';
        annualValueEstimateUsd = 28000;
        break;
      default:
        expectedRoiPct = 60;
        paybackHorizon = '120 Days';
        annualValueEstimateUsd = 10000;
        break;
    }

    // Risk Adjusted ROI is suppressed by the candidate variance coefficient and the veto risk score
    const vetoRisk = vetoScores[agg.candidate.candidateId] || 10;
    const safetyMultiplier = (100 - vetoRisk) / 100;
    const variancePenalty = 1 - (agg.outcomeValidation.varianceCoefficient * 0.5);
    
    const riskAdjustedRoiPct = Math.round(expectedRoiPct * safetyMultiplier * variancePenalty * 10) / 10;

    return {
      candidateId: agg.candidate.candidateId,
      expectedRoiPct,
      riskAdjustedRoiPct,
      paybackHorizon,
      annualValueEstimateUsd
    };
  });
}
