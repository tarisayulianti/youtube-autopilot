import { getRevenueDB } from './revenue-db.js';
import { AffiliateRevenue } from './revenue-types.js';

export interface AffiliateMetricsSummary {
  totalAffiliateRevenue: number;
  averageConversionRate: number;
  topPerformingPartner: string;
  payoutStabilityIndex: number; // 0 - 100
}

export function evaluateAffiliatePerformance(): AffiliateMetricsSummary {
  const db = getRevenueDB();
  const totalAffiliateRevenue = db.affiliates.reduce((sum, a) => sum + a.totalPayoutUsd, 0);
  
  const avgConversion = db.affiliates.reduce((sum, a) => sum + a.conversionRatePercent, 0) / (db.affiliates.length || 1);

  let topPerformingPartner = 'None';
  let maxPayout = 0;
  db.affiliates.forEach(a => {
    if (a.totalPayoutUsd > maxPayout) {
      maxPayout = a.totalPayoutUsd;
      topPerformingPartner = a.partnerName;
    }
  });

  // Calculate payout stability based on active affiliates (all active = 100, delinquent drops it)
  const activeCount = db.affiliates.filter(a => a.status === 'Active').length;
  const totalCount = db.affiliates.length;
  const payoutStabilityIndex = totalCount > 0 ? Math.round((activeCount / totalCount) * 100) : 100;

  return {
    totalAffiliateRevenue,
    averageConversionRate: parseFloat(avgConversion.toFixed(2)),
    topPerformingPartner,
    payoutStabilityIndex
  };
}
