import { getRevenueDB } from './revenue-db.js';
import { calculateIngestedMetrics } from './revenue-ingestion-engine.js';
import { compileRevenueRisks } from './revenue-risk-engine.js';
import { evaluateSponsorshipPerformance } from './sponsorship-engine.js';
import { evaluateAffiliatePerformance } from './affiliate-engine.js';
import { RevenueWatchdogEvent } from './revenue-types.js';

export function runRevenueWatchdogScan(): RevenueWatchdogEvent[] {
  const db = getRevenueDB();
  const metrics = calculateIngestedMetrics();
  const risksReport = compileRevenueRisks();
  const sponsorReport = evaluateSponsorshipPerformance();
  const affiliateReport = evaluateAffiliatePerformance();
  
  const detectedEvents: Omit<RevenueWatchdogEvent, 'id' | 'timestamp' | 'resolved'>[] = [];

  // 1. Detect Sponsor Dependency
  const sponsorShare = metrics.totalRevenueUsd > 0 
    ? (sponsorReport.totalSponsorshipContractValue / metrics.totalRevenueUsd) * 100 
    : 0;
  if (sponsorShare > 45) {
    detectedEvents.push({
      eventType: 'SPONSOR_DEPENDENCY',
      description: `Sponsorship contract yield constitutes ${Math.round(sponsorShare)}% of total capital flow. Diversification recommended.`,
      severity: 'medium',
      remediationRecommendation: 'Incorporate co-sponsorship slots and expand tech stack affiliate offers.'
    });
  }

  // 2. Detect Affiliate Dependency
  const affiliateShare = metrics.totalRevenueUsd > 0
    ? (affiliateReport.totalAffiliateRevenue / metrics.totalRevenueUsd) * 100
    : 0;
  if (affiliateShare > 40) {
    detectedEvents.push({
      eventType: 'AFFILIATE_DEPENDENCY',
      description: `Affiliate referrals constitute ${Math.round(affiliateShare)}% of the model's total yield.`,
      severity: 'medium',
      remediationRecommendation: 'Audit contracts to shift links to larger CPM AdSense/direct sponsor frameworks.'
    });
  }

  // 3. Detect RPM degradation
  if (metrics.overallRpm < 8.0) {
    detectedEvents.push({
      eventType: 'RPM_DEGRADATION',
      description: `Channel average RPM is ${metrics.overallRpm}. Warning limit is 8.0.`,
      severity: 'high',
      remediationRecommendation: 'Publish high ad-tier content subjects targeting cloud engineering niches.'
    });
  }

  // 4. Detect Forecast Drift
  if (metrics.revenueForecastAccuracyPercent < 90) {
    detectedEvents.push({
      eventType: 'FORECAST_DRIFT',
      description: `ML Forecasting accuracy score dips to ${metrics.revenueForecastAccuracyPercent}%.`,
      severity: 'low',
      remediationRecommendation: 'Re-calibrate model regression parameters inside executive optimizer.'
    });
  }

  // Synchronize with database events list: Only add unique ones that aren't already logged
  detectedEvents.forEach((ev) => {
    const isNew = !db.watchdogEvents.some(
      existing => existing.eventType === ev.eventType && !existing.resolved
    );
    if (isNew) {
      db.watchdogEvents.push({
        ...ev,
        id: `wd-ev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: new Date().toISOString(),
        resolved: false
      });
    }
  });

  return db.watchdogEvents;
}
