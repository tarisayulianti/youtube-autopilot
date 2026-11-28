export interface LearningPattern {
  patternId: string;
  name: string;
  type: 'SUCCESS' | 'FAILURE' | 'ANOMALY';
  frequency: number;
  lastObserved: string;
  description: string;
  evidenceSource: string;
  reliabilityScore: number; // 0-100%
}

export function extractLearningPatterns(): LearningPattern[] {
  return [
    {
      patternId: 'PAT-01',
      name: 'Dynamic Paywall Revenue Acceleration',
      type: 'SUCCESS',
      frequency: 14,
      lastObserved: new Date().toISOString(),
      description: 'Adjustment of paywall elasticity yields a steady upward trend in subscription conversion with less than 2% deviation from forecasted bounds.',
      evidenceSource: 'KPI-02 (Subscription Conversion Margin), REC-VAL-01',
      reliabilityScore: 96
    },
    {
      patternId: 'PAT-02',
      name: 'Discount Push Segment Muting',
      type: 'FAILURE',
      frequency: 6,
      lastObserved: new Date().toISOString(),
      description: 'Cohort-segmented premium discount push campaigns regularly fail to meet predicted peaks, resulting in a muted gain due to cannibalization effects.',
      evidenceSource: 'REC-VAL-03 (Cohort-segmented Premium Discount)',
      reliabilityScore: 88
    },
    {
      patternId: 'PAT-03',
      name: 'Notification Over-Saturation Resistance',
      type: 'ANOMALY',
      frequency: 4,
      lastObserved: new Date().toISOString(),
      description: 'User engagement and CTR demonstrate an unexpected resilience to staggered notification chains, outperforming pessimistic churn predictions.',
      evidenceSource: 'REC-VAL-02 (Staggered Notification Re-engagement)',
      reliabilityScore: 92
    },
    {
      patternId: 'PAT-04',
      name: 'Ad Layout Interval Calibration Decay',
      type: 'SUCCESS',
      frequency: 9,
      lastObserved: new Date().toISOString(),
      description: 'Self-optimizing ad layout intervals consistently maintain efficiency margins close to predictions, verifying the stability of layout simulation algorithms.',
      evidenceSource: 'KPI-01 (Ad Revenue Index), REC-VAL-04',
      reliabilityScore: 94
    }
  ];
}
