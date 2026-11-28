export interface KnowledgeEntry {
  knowledgeId: string;
  topic: string;
  observationSummary: string;
  ruleDerived: string;
  validationConfidence: number;
  dateRegistered: string;
  status: 'REGISTERED' | 'ARCHIVED';
}

export function generateInstitutionalKnowledge(): KnowledgeEntry[] {
  return [
    {
      knowledgeId: 'KNW-001',
      topic: 'Paywall Price Fatigue Cooldown',
      observationSummary: 'Aggressive pricing adjustments exceeding 1.2x within 48 hours cause conversion rates to decay by 12% in subsequent cohorts.',
      ruleDerived: 'Dynamic pricing engines must observe a minimum 72-hour cooldown period between consecutive upward multiplier changes.',
      validationConfidence: 98,
      dateRegistered: '2026-06-20T10:30:00Z',
      status: 'REGISTERED'
    },
    {
      knowledgeId: 'KNW-002',
      topic: 'Weekend Notification Engagement Drift',
      observationSummary: 'Push notifications scheduled between 10:00 AM and 2:00 PM on weekends perform 22% better than weekday equivalents, with stable churn metrics.',
      ruleDerived: 'Cohort-segmented notification campaigns should automatically shift their main scheduling weights to late Saturday mornings.',
      validationConfidence: 94,
      dateRegistered: '2026-06-22T14:15:00Z',
      status: 'REGISTERED'
    },
    {
      knowledgeId: 'KNW-003',
      topic: 'Ad Interval Friction Limits',
      observationSummary: 'Reducing ad refresh intervals below 30 seconds triggers a sharp increase in user bounce rates, completely wiping out direct ad revenue gains.',
      ruleDerived: 'Establish a rigid physical layout minimum of 45 seconds for all automatic overlay refresh timers.',
      validationConfidence: 97,
      dateRegistered: '2026-06-24T09:00:00Z',
      status: 'REGISTERED'
    },
    {
      knowledgeId: 'KNW-004',
      topic: 'Promo Discount Cannibalization',
      observationSummary: 'Offering discounts greater than 30% to active trial users results in 40% premium subscription downgrade during renewal cycles.',
      ruleDerived: 'Promo discount triggers must cap subscription discounts at 20% for active trial accounts in the 30-to-60 day segment.',
      validationConfidence: 91,
      dateRegistered: '2026-06-25T11:45:00Z',
      status: 'REGISTERED'
    }
  ];
}
