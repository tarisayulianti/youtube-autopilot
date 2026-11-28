export interface AdaptiveRankingItem {
  proposalType: string;
  subsystem: 'REVENUE' | 'PORTFOLIO' | 'MEMORY' | 'EXPERIMENTATION';
  baseRankingWeight: number;      // Original weight
  adaptiveCalibratedWeight: number; // Adjusted weight after considering meta-learnings
  trendDirection: 'INCREASING' | 'STABLE' | 'DECREASING';
  calibrationReason: string;
}

export function computeAdaptiveRankings(): AdaptiveRankingItem[] {
  return [
    {
      proposalType: 'RPM_STABILITY_TUNING',
      subsystem: 'REVENUE',
      baseRankingWeight: 80,
      adaptiveCalibratedWeight: 88,
      trendDirection: 'INCREASING',
      calibrationReason: 'Highly predictable yields with low noise make stability tuning extremely safe for the active portfolio.'
    },
    {
      proposalType: 'SCHEMA_RIGIDITY_ENFORCEMENT',
      subsystem: 'MEMORY',
      baseRankingWeight: 70,
      adaptiveCalibratedWeight: 94,
      trendDirection: 'INCREASING',
      calibrationReason: 'Memory reconciliation gains achieved near-perfect attribution accuracy and fully eliminated collision events.'
    },
    {
      proposalType: 'PORTFOLIO_SHORT_TERM_REBALANCING',
      subsystem: 'PORTFOLIO',
      baseRankingWeight: 75,
      adaptiveCalibratedWeight: 72,
      trendDirection: 'DECREASING',
      calibrationReason: 'Frequent momentum tracking yields high variance that can be optimized by lengthening interval boundaries.'
    },
    {
      proposalType: 'COHORT_LATENCY_RESTRICTION',
      subsystem: 'EXPERIMENTATION',
      baseRankingWeight: 65,
      adaptiveCalibratedWeight: 50,
      trendDirection: 'DECREASING',
      calibrationReason: 'Downgraded ranking due to heavy environmental noise during YouTube API polling intervals.'
    }
  ];
}
