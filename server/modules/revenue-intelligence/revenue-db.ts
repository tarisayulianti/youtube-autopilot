import {
  RevenueRecord,
  RevenueSource,
  AffiliateRevenue,
  SponsorshipRevenue,
  RevenueForecast,
  RoiHistory,
  RevenueRisk,
  RevenueWatchdogEvent
} from './revenue-types.js';

class RevenueDatabase {
  public records: RevenueRecord[] = [];
  public sources: RevenueSource[] = [];
  public affiliates: AffiliateRevenue[] = [];
  public sponsorships: SponsorshipRevenue[] = [];
  public forecasts: RevenueForecast[] = [];
  public roiHistoryList: RoiHistory[] = [];
  public risks: RevenueRisk[] = [];
  public watchdogEvents: RevenueWatchdogEvent[] = [];

  constructor() {
    this.seedDefaults();
  }

  private seedDefaults() {
    // 1. Revenue Sources
    this.sources = [
      { id: 'src-adsense', name: 'Google AdSense (Video CPM)', type: 'AdSense', monthlyYieldUsd: 12450, uniquelyTrackedFlag: true },
      { id: 'src-affiliate-tech', name: 'Techgear GearShop Rewards', type: 'Affiliate', monthlyYieldUsd: 3120, conversionRatePercent: 4.8, clickCount: 1200, uniquelyTrackedFlag: true },
      { id: 'src-sponsor-host', name: 'HostGenius Inc Cloud Sponsor', type: 'Sponsorship', monthlyYieldUsd: 15000, uniquelyTrackedFlag: true },
    ];

    // 2. Revenue Records
    const now = new Date();
    for (let i = 0; i < 30; i++) {
      const dateString = new Date(now.getTime() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      this.records.push({
        id: `rec-adsense-${i}`,
        sourceId: 'src-adsense',
        amountUsd: 400 + Math.sin(i) * 50,
        date: dateString,
        merchantName: 'Google LLC',
        category: 'AdSense',
        attributionSource: `Video ID #${100 + i}`
      });
      this.records.push({
        id: `rec-affiliate-${i}`,
        sourceId: 'src-affiliate-tech',
        amountUsd: 90 + Math.cos(i) * 15,
        date: dateString,
        merchantName: 'Techgear Co.',
        category: 'Affiliate',
        attributionSource: `Video ID #${105 + i}`
      });
    }

    // 3. Affiliate details
    this.affiliates = [
      { id: 'aff-1', partnerName: 'Techgear Shop', productName: 'Developer Ergonomic Desk Chair', clickThroughCount: 1280, conversionRatePercent: 4.5, totalPayoutUsd: 3120, status: 'Active' },
      { id: 'aff-2', partnerName: 'BookHub Depot', productName: 'Learn Rust Programming Book', clickThroughCount: 3400, conversionRatePercent: 6.2, totalPayoutUsd: 1890, status: 'Active' },
      { id: 'aff-3', partnerName: 'HostGenius', productName: 'Root Virtual Servers Dedicated', clickThroughCount: 540, conversionRatePercent: 2.1, totalPayoutUsd: 1100, status: 'Active' }
    ];

    // 4. Sponsorship details
    this.sponsorships = [
      { id: 'spon-1', sponsorName: 'HostGenius Cloud Hosting', campaignTitle: 'Q2 Dedicated Sandbox Integrations', contractValueUsd: 15000, fulfilledDeliverablesCount: 3, totalDeliverablesCount: 4, status: 'Active' },
      { id: 'spon-2', sponsorName: 'NordVPN Security Solutions', campaignTitle: 'Privacy Awareness Integration', contractValueUsd: 8500, fulfilledDeliverablesCount: 2, totalDeliverablesCount: 2, status: 'Completed' },
      { id: 'spon-3', sponsorName: 'MasterClass Coding Academy', campaignTitle: 'AI-Led Interactive Bootcamps', contractValueUsd: 12000, fulfilledDeliverablesCount: 0, totalDeliverablesCount: 3, status: 'Pending' }
    ];

    // 5. Forecasts
    const futureDate1 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const futureDate2 = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    this.forecasts = [
      { id: 'fc-30d', targetDate: futureDate1, projectedAmountUsd: 32500, optimisticAmountUsd: 36000, pessimisticAmountUsd: 28500, forecastAccuracyScore: 94 },
      { id: 'fc-60d', targetDate: futureDate2, projectedAmountUsd: 34200, optimisticAmountUsd: 39500, pessimisticAmountUsd: 29000, forecastAccuracyScore: 92 }
    ];

    // 6. ROI History
    this.roiHistoryList = [
      { id: 'roi-1', campaignOrStrategy: 'AdSense High-CTR Thumbs Experiment #28', marketingCostUsd: 450, generatedRevenueUsd: 12450, calculatedRoiPercent: 2666, efficiencyScore: 95 },
      { id: 'roi-2', campaignOrStrategy: 'Affiliate Premium Link injection campaign', marketingCostUsd: 250, generatedRevenueUsd: 6110, calculatedRoiPercent: 2344, efficiencyScore: 92 },
      { id: 'roi-3', campaignOrStrategy: 'AI CEO Video Optimization Engine Upgrade', marketingCostUsd: 1500, generatedRevenueUsd: 22000, calculatedRoiPercent: 1366, efficiencyScore: 94 }
    ];

    // 7. Revenue Risks
    this.risks = [
      { id: 'risk-1', name: 'High Sponsor Yield Concentration', riskType: 'SponsorDependency', riskLevel: 'HIGH', description: 'Over 50% of the active monthly commercial yield stems from a single recurring sponsor contract.', isMitigated: false, remediationPlan: 'Scale affiliate campaigns and diversify current mid-roll sponsorships.' },
      { id: 'risk-2', name: 'AdSense RPM Fluctuations', riskType: 'RpmCollapse', riskLevel: 'LOW', description: 'Video CPM metrics exhibiting minor seasonal variance.', isMitigated: true, remediationPlan: 'Leverage smart video category selection to steer content into high CPM verticals.' },
      { id: 'risk-3', name: 'Forecast Drift Index Variance', riskType: 'ForecastDrift', riskLevel: 'LOW', description: 'AI forecasting accuracy variation in outer monthly intervals.', isMitigated: true, remediationPlan: 'Re-sync ML learning iterations dynamically using past continuous cycles.' }
    ];

    // 8. Watchdog events
    this.watchdogEvents = [
      { id: 'wd-ev-1', timestamp: new Date(now.getTime() - 2 * 3600 * 1000).toISOString(), eventType: 'SPONSOR_DEPENDENCY', description: 'Sponsorship reliance index exceeds 45%. Warning flagged.', severity: 'medium', remediationRecommendation: 'Incorporate new affiliate links to spread distribution of total revenue streams.', resolved: false }
    ];
  }
}

let dbInstance: RevenueDatabase | null = null;

export function getRevenueDB(): RevenueDatabase {
  if (!dbInstance) {
    dbInstance = new RevenueDatabase();
  }
  return dbInstance;
}
