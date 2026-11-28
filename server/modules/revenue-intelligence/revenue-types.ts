export interface RevenueRecord {
  id: string;
  sourceId: string;
  amountUsd: number;
  date: string; // ISO String
  merchantName: string;
  category: 'AdSense' | 'Affiliate' | 'Sponsorship';
  attributionSource: string; // e.g., "Video ID #13"
}

export interface RevenueSource {
  id: string;
  name: string;
  type: 'AdSense' | 'Affiliate' | 'Sponsorship';
  monthlyYieldUsd: number;
  conversionRatePercent?: number;
  clickCount?: number;
  uniquelyTrackedFlag: boolean;
}

export interface AffiliateRevenue {
  id: string;
  partnerName: string;
  productName: string;
  clickThroughCount: number;
  conversionRatePercent: number;
  totalPayoutUsd: number;
  status: 'Active' | 'Delinquent';
}

export interface SponsorshipRevenue {
  id: string;
  sponsorName: string;
  campaignTitle: string;
  contractValueUsd: number;
  fulfilledDeliverablesCount: number;
  totalDeliverablesCount: number;
  status: 'Active' | 'Completed' | 'Pending';
}

export interface RevenueForecast {
  id: string;
  targetDate: string; // ISO
  projectedAmountUsd: number;
  optimisticAmountUsd: number;
  pessimisticAmountUsd: number;
  forecastAccuracyScore: number;
}

export interface RoiHistory {
  id: string;
  campaignOrStrategy: string;
  marketingCostUsd: number;
  generatedRevenueUsd: number;
  calculatedRoiPercent: number;
  efficiencyScore: number; // 0 - 100
}

export interface RevenueRisk {
  id: string;
  name: string;
  riskType: 'Concentration' | 'ForecastDrift' | 'RpmCollapse' | 'SponsorDependency' | 'AffiliateDependency';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  isMitigated: boolean;
  remediationPlan: string;
}

export interface RevenueScoreReport {
  compositeScore: number;
  revenueForecastAccuracy: number;
  revenueRiskGovernance: number;
  revenueIntegrity: number;
  isCategoryRPassed: boolean;
}

export interface RevenueWatchdogEvent {
  id: string;
  timestamp: string;
  eventType: 'REVENUE_COLLAPSE' | 'RPM_DEGRADATION' | 'SPONSOR_DEPENDENCY' | 'AFFILIATE_DEPENDENCY' | 'FORECAST_DRIFT';
  description: string;
  severity: 'low' | 'medium' | 'high';
  remediationRecommendation: string;
  resolved: boolean;
}
