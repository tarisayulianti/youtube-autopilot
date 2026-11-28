import { calculateIngestedMetrics } from '../revenue-ingestion-engine.js';
import { calculateRoiMetrics } from '../roi-engine.js';
import { compileRevenueRisks } from '../revenue-risk-engine.js';

export interface DelegateVoteRecommendation {
  voterName: 'Revenue Intelligence Delegate';
  stance: 'APPROVE' | 'REJECT' | 'ABSTAIN';
  weight: number;
  criteriaScores: {
    roiRating: number;      // 0 - 100
    rpmRating: number;      // 0 - 100
    stabilityRating: number; // 0 - 100
    sponsorSafetyRating: number; // 0 - 100
    affiliateRating: number; // 0 - 100
  };
  narrativeJustification: string;
}

export function compileRevenueDelegateRecommendation(): DelegateVoteRecommendation {
  const metrics = calculateIngestedMetrics();
  const roi = calculateRoiMetrics();
  const risks = compileRevenueRisks();

  // Evaluate CPM Stability and safety thresholds
  const roiRating = Math.min(Math.round((roi.portfolioRoiPercent / 3000) * 100), 100);
  const rpmRating = Math.min(Math.round((metrics.overallRpm / 12) * 100), 100);
  
  const sponsorRisk = (risks.risksList || []).find(r => r.riskType === 'SponsorDependency');
  const sponsorSafetyRating = sponsorRisk ? (sponsorRisk.isMitigated ? 80 : 35) : 100;

  const affiliateRating = Math.min(Math.round((metrics.affiliateConversionRate / 5) * 100), 100);
  
  const stabilityRating = Math.round(
    (roiRating * 0.3) + 
    (rpmRating * 0.3) + 
    (sponsorSafetyRating * 0.2) + 
    (affiliateRating * 0.2)
  );

  // Stance decision logic
  let stance: 'APPROVE' | 'REJECT' | 'ABSTAIN' = 'APPROVE';
  if (stabilityRating < 40) {
    stance = 'REJECT';
  } else if (stabilityRating < 60) {
    stance = 'ABSTAIN';
  }

  const narrativeJustification = stance === 'REJECT'
    ? 'Critical Alert: Substandard yield signals or unbalanced advertiser dependencies require dynamic budget halt.'
    : stance === 'ABSTAIN'
    ? 'Stability threshold is borderline. Waiting for subsequent monthly ledger reconciliation before approving core budgets.'
    : 'Strong physical performance vectors. The corporate channel continues displaying healthy growth trajectories.';

  return {
    voterName: 'Revenue Intelligence Delegate',
    stance,
    weight: 1, // Traditional 1-delegate legislative layout
    criteriaScores: {
      roiRating,
      rpmRating,
      stabilityRating,
      sponsorSafetyRating,
      affiliateRating
    },
    narrativeJustification
  };
}
