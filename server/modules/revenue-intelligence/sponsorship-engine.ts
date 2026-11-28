import { getRevenueDB } from './revenue-db.js';
import { SponsorshipRevenue } from './revenue-types.js';

export interface SponsorshipMetricsSummary {
  totalSponsorshipContractValue: number;
  averageDeliverableCompletionPercent: number;
  totalActiveSponsorsCount: number;
  sponsorConcentrationRiskIndex: number; // 0 - 100
}

export function evaluateSponsorshipPerformance(): SponsorshipMetricsSummary {
  const db = getRevenueDB();
  
  const totalSponsorshipContractValue = db.sponsorships.reduce((sum, s) => sum + s.contractValueUsd, 0);
  
  const completionSum = db.sponsorships.reduce((sum, s) => {
    const fraction = s.totalDeliverablesCount > 0 ? (s.fulfilledDeliverablesCount / s.totalDeliverablesCount) : 1;
    return sum + (fraction * 100);
  }, 0);
  const averageDeliverableCompletionPercent = Math.round(completionSum / (db.sponsorships.length || 1));

  const totalActiveSponsorsCount = db.sponsorships.filter(s => s.status === 'Active').length;

  // Calculate concentration score: highest contract value / total contract value
  let maxVal = 0;
  db.sponsorships.forEach(s => {
    if (s.contractValueUsd > maxVal) maxVal = s.contractValueUsd;
  });
  const sponsorConcentrationRiskIndex = totalSponsorshipContractValue > 0
    ? Math.round((maxVal / totalSponsorshipContractValue) * 100)
    : 0;

  return {
    totalSponsorshipContractValue,
    averageDeliverableCompletionPercent,
    totalActiveSponsorsCount,
    sponsorConcentrationRiskIndex
  };
}
