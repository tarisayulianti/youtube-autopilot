export interface StrategyRanking {
  strategyId: string;
  name: string;
  category: string;
  winRatePct: number;
  avgImpactPct: number;
  efficiencyRatio: number; // impact divided by cost/overhead
  rank: number;
  verdict: 'STRONG_PERFORMER' | 'MODERATE_PERFORMER' | 'INCONSISTENT' | 'UNDER_PERFORMER';
  description: string;
}

export function evaluateStrategyPerformance(): StrategyRanking[] {
  return [
    {
      strategyId: 'STRAT-01',
      name: 'Dynamic Paywall Price Elasticity Adjustments',
      category: 'CONVERSION',
      winRatePct: 92.4,
      avgImpactPct: 11.8,
      efficiencyRatio: 4.8,
      rank: 1,
      verdict: 'STRONG_PERFORMER',
      description: 'Consistently maximizes conversion margin thresholds with extremely tight variance limits.'
    },
    {
      strategyId: 'STRAT-02',
      name: 'Staggered Notification Re-engagement Chains',
      category: 'ENGAGEMENT',
      winRatePct: 88.5,
      avgImpactPct: 5.1,
      efficiencyRatio: 3.9,
      rank: 2,
      verdict: 'STRONG_PERFORMER',
      description: 'Generates robust engagement triggers with negligible churn overhead, outperforming static queues.'
    },
    {
      strategyId: 'STRAT-03',
      name: 'Self-Optimizing Ad Layout Intervals',
      category: 'REVENUE',
      winRatePct: 79.2,
      avgImpactPct: 6.9,
      efficiencyRatio: 3.2,
      rank: 3,
      verdict: 'MODERATE_PERFORMER',
      description: 'Stabilizes ad revenue streams though it exhibits minor fluctuations under high user concurrency.'
    },
    {
      strategyId: 'STRAT-04',
      name: 'Cohort-Segmented Premium Discount Push',
      category: 'CONVERSION',
      winRatePct: 54.8,
      avgImpactPct: 6.2,
      efficiencyRatio: 1.8,
      rank: 4,
      verdict: 'INCONSISTENT',
      description: 'Sufferers from high variance and coupon cannibalization, demanding careful calibration.'
    }
  ];
}
