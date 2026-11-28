export interface RecommendationEffectiveness {
  recommendationId: string;
  title: string;
  category: string;
  predictedImpactPct: number;
  observedImpactPct: number;
  effectivenessScore: number; // 0-100 rating
  classification: 'EXCEPTIONAL_PAYOFF' | 'EXPECTED_ALIGNMENT' | 'MUTED_GAIN' | 'MARGINAL_LOSS';
  gatingApproved: boolean;
}

export function evaluateRecommendationEffectiveness(): RecommendationEffectiveness[] {
  return [
    {
      recommendationId: 'REC-VAL-01',
      title: 'Dynamic Paywall Elasticity Adjustment',
      category: 'REVENUE',
      predictedImpactPct: 12.4,
      observedImpactPct: 11.8,
      effectivenessScore: 95,
      classification: 'EXPECTED_ALIGNMENT',
      gatingApproved: true
    },
    {
      recommendationId: 'REC-VAL-02',
      title: 'Staggered Notification Re-engagement Chains',
      category: 'ENGAGEMENT',
      predictedImpactPct: 4.8,
      observedImpactPct: 5.1,
      effectivenessScore: 98,
      classification: 'EXCEPTIONAL_PAYOFF',
      gatingApproved: true
    },
    {
      recommendationId: 'REC-VAL-03',
      title: 'Cohort-segmented Premium Discount Push',
      category: 'CONVERSION',
      predictedImpactPct: 8.5,
      observedImpactPct: 6.2,
      effectivenessScore: 73,
      classification: 'MUTED_GAIN',
      gatingApproved: true
    },
    {
      recommendationId: 'REC-VAL-04',
      title: 'Self-Optimizing Ad Layout Intervals',
      category: 'EFFICIENCY',
      predictedImpactPct: 7.2,
      observedImpactPct: 6.9,
      effectivenessScore: 96,
      classification: 'EXPECTED_ALIGNMENT',
      gatingApproved: true
    }
  ];
}
