export interface ConfidenceAdjustment {
  bucketRange: string;
  historicalObservedSuccessPct: number;
  predictedAveragePct: number;
  currentCalibrationGapPct: number;
  recommendedAdjustmentPct: number;
  justification: string;
  evolutionTrend: 'STABILIZING' | 'DEGRADING' | 'OPTIMISTIC';
}

export function evaluateConfidenceEvolution(): ConfidenceAdjustment[] {
  return [
    {
      bucketRange: '90% - 100%',
      historicalObservedSuccessPct: 92,
      predictedAveragePct: 95,
      currentCalibrationGapPct: 3,
      recommendedAdjustmentPct: -3.0,
      justification: 'The model exhibits a slight optimistic bias in high-confidence regions. Damping the output by -3% prevents aggressive over-allocations.',
      evolutionTrend: 'STABILIZING'
    },
    {
      bucketRange: '80% - 89%',
      historicalObservedSuccessPct: 81,
      predictedAveragePct: 84,
      currentCalibrationGapPct: 3,
      recommendedAdjustmentPct: -3.0,
      justification: 'Stable tracking with a minor over-prediction of success. A tiny downward offset ensures safety bounds are respected.',
      evolutionTrend: 'STABILIZING'
    },
    {
      bucketRange: '70% - 79%',
      historicalObservedSuccessPct: 76,
      predictedAveragePct: 74,
      currentCalibrationGapPct: -2,
      recommendedAdjustmentPct: 2.0,
      justification: 'Slightly under-predicting actual gains in mid-tier campaigns. A minor positive offset corrects this conservative variance.',
      evolutionTrend: 'STABILIZING'
    },
    {
      bucketRange: 'Under 70%',
      historicalObservedSuccessPct: 62,
      predictedAveragePct: 58,
      currentCalibrationGapPct: -4,
      recommendedAdjustmentPct: 4.0,
      justification: 'Demonstrates robust performance under high-uncertainty cohorts. Boosting expectations by +4% recovers lost opportunities.',
      evolutionTrend: 'OPTIMISTIC'
    }
  ];
}
