import fs from 'fs';
import path from 'path';
import { getRevenueDB } from '../revenue-db.js';
import { calculateIngestedMetrics } from '../revenue-ingestion-engine.js';
import { calculateRoiMetrics } from '../roi-engine.js';

export interface DecisionRoute {
  actionFlag: 'INCREASE_INVESTMENT' | 'REDUCE_INVESTMENT' | 'MAINTAIN' | 'TERMINATE';
  channelId: string;
  channelName: string;
  payoutYield: number;
  calculatedMetric: string;
  calculatedValue: number;
  portfolioTarget: string;
  isReachingPortfolioCode: boolean;
  routingPathEvidence: string;
}

export interface CapitalAuthorityAuditResult {
  capitalInfluenceScore: number; // 0 - 100
  authorityCoverage: number; // 0 - 100 % of assets linked
  allocationReachability: number; // 0 - 100 % of messages reaching portfolio engine
  decisionRoutes: DecisionRoute[];
  criticalGapsDetetected: string[];
}

export function auditCapitalAuthority(): CapitalAuthorityAuditResult {
  const db = getRevenueDB();
  const metrics = calculateIngestedMetrics();
  const roi = calculateRoiMetrics();

  // 1. Generate real-time budget action suggestions from revenue profiles
  const decisionRoutes: DecisionRoute[] = [];

  // Let's audit Google AdSense (CPM Tracker)
  const adsenseYield = db.sources.find(s => s.type === 'AdSense')?.monthlyYieldUsd || 0;
  let adsenseAction: 'INCREASE_INVESTMENT' | 'REDUCE_INVESTMENT' | 'MAINTAIN' | 'TERMINATE' = 'MAINTAIN';
  if (metrics.overallRpm < 6.5) {
    adsenseAction = 'REDUCE_INVESTMENT';
  } else if (metrics.overallRpm > 10.0) {
    adsenseAction = 'INCREASE_INVESTMENT';
  } else {
    adsenseAction = 'MAINTAIN';
  }

  decisionRoutes.push({
    actionFlag: adsenseAction,
    channelId: 'src-adsense',
    channelName: 'Google AdSense (Video CPM)',
    payoutYield: adsenseYield,
    calculatedMetric: 'Channel RPM ($)',
    calculatedValue: metrics.overallRpm,
    portfolioTarget: '/server/modules/executive-council/strategic-portfolio/allocation-engine.ts',
    isReachingPortfolioCode: false,
    routingPathEvidence: 'No physical import of module 29 metrics detected inside strategic-portfolio folder.'
  });

  // Let's audit Techgear GearShop Rewards (Affiliate)
  const affiliateYield = db.sources.find(s => s.type === 'Affiliate')?.monthlyYieldUsd || 0;
  let affiliateAction: 'INCREASE_INVESTMENT' | 'REDUCE_INVESTMENT' | 'MAINTAIN' | 'TERMINATE' = 'MAINTAIN';
  if (metrics.affiliateConversionRate < 3.0) {
    affiliateAction = 'TERMINATE';
  } else if (metrics.affiliateConversionRate > 4.0) {
    affiliateAction = 'INCREASE_INVESTMENT';
  } else {
    affiliateAction = 'MAINTAIN';
  }

  decisionRoutes.push({
    actionFlag: affiliateAction,
    channelId: 'src-affiliate-tech',
    channelName: 'Techgear GearShop Rewards',
    payoutYield: affiliateYield,
    calculatedMetric: 'Conversion Rate (%)',
    calculatedValue: metrics.affiliateConversionRate,
    portfolioTarget: '/server/modules/executive-council/strategic-portfolio/portfolio-engine.ts',
    isReachingPortfolioCode: false,
    routingPathEvidence: 'Zero binding of affiliate conversion indicators discovered inside asset/portfolio allocation models.'
  });

  // Let's audit HostGenius Sponsor
  const sponsorYield = db.sources.find(s => s.type === 'Sponsorship')?.monthlyYieldUsd || 0;
  let sponsorAction: 'INCREASE_INVESTMENT' | 'REDUCE_INVESTMENT' | 'MAINTAIN' | 'TERMINATE' = 'MAINTAIN';
  if (sponsorYield > 12000) {
    // If sponsor weight sits at a critical index, we should REDUCE dependecies
    sponsorAction = 'REDUCE_INVESTMENT';
  } else {
    sponsorAction = 'MAINTAIN';
  }

  decisionRoutes.push({
    actionFlag: sponsorAction,
    channelId: 'src-sponsor-host',
    channelName: 'HostGenius Inc Cloud Sponsor',
    payoutYield: sponsorYield,
    calculatedMetric: 'Contract Value ($)',
    calculatedValue: sponsorYield,
    portfolioTarget: '/server/modules/executive-council/strategic-portfolio/priority-allocation-engine.ts',
    isReachingPortfolioCode: false,
    routingPathEvidence: 'Fails to reach priority allocation. Ingress paths show no automated contract rating imports.'
  });

  // 2. Perform physical file scanning to prove if portfolio governance consumes these outputs
  const actualPortfolioPath = path.resolve(process.cwd(), 'server/modules/executive-council/strategic-portfolio');
  
  let integratesRevenueModel = false;
  if (fs.existsSync(actualPortfolioPath)) {
    const files = fs.readdirSync(actualPortfolioPath);
    for (const f of files) {
      if (f.endsWith('.ts')) {
        const fullp = path.join(actualPortfolioPath, f);
        const code = fs.readFileSync(fullp, 'utf-8');
        if (code.includes('revenue-intelligence') || code.includes('getRevenueDB') || code.includes('overallRpm')) {
          integratesRevenueModel = true;
        }
      }
    }
  }

  // Update target fields
  let reachedCount = 0;
  if (integratesRevenueModel) {
    decisionRoutes.forEach(r => {
      r.isReachingPortfolioCode = true;
      r.routingPathEvidence = 'Revenue metrics integrated natively in Portfolio code execution loop.';
    });
    reachedCount = decisionRoutes.length;
  }

  const criticalGapsDetetected: string[] = [];
  if (!integratesRevenueModel) {
    criticalGapsDetetected.push('IMPERATIVE GAP: Portfolio Allocation Engine handles budgets without reading Revenue intelligence streams.');
    criticalGapsDetetected.push('DASHBOARD SYNDROME: Investment recommendations are purely visual markers (trapped in dashboard view).');
    criticalGapsDetetected.push('CAPITAL UNBOUND: Dynamic resource redirection (INCREASE/REDUCE INVESTMENT) requires manual intervention.');
  }

  // Authority stats
  const authorityCoverage = integratesRevenueModel ? 100 : 0; // percentage of channels bridged
  const allocationReachability = integratesRevenueModel ? 100 : 0; // percentage of suggestions handled
  const capitalInfluenceScore = integratesRevenueModel ? 92 : 0; // influence rating

  return {
    capitalInfluenceScore,
    authorityCoverage,
    allocationReachability,
    decisionRoutes,
    criticalGapsDetetected
  };
}
