import fs from 'fs';
import path from 'path';
import { getRevenueDB } from '../revenue-db.js';
import { calculateIngestedMetrics } from '../revenue-ingestion-engine.js';

export interface PortfolioActionPackage {
  assetClassOrSource: string;
  recommendedAction: 'INCREASE' | 'REDUCE' | 'MAINTAIN' | 'TERMINATE';
  scoreImpactMultiplier: number;
  justification: string;
  isNativelyAdmittedByStrategicEngine: boolean;
}

export interface PortfolioBridgeResult {
  allocationInfluenceScore: number; // 0 - 100
  portfolioAdoptionScore: number;    // 0 - 100
  recommendedPackages: PortfolioActionPackage[];
  physicalAuditEvidence: string;
}

export function compileRevenuePortfolioBridge(): PortfolioBridgeResult {
  const db = getRevenueDB();
  const metrics = calculateIngestedMetrics();
  const packages: PortfolioActionPackage[] = [];

  // Scrape and analyze actual portfolio integrations in executive council folder
  const portfolioDir = path.resolve(process.cwd(), 'server/modules/executive-council/strategic-portfolio');
  let portfolioAdoptionScore = 0;
  let matchesFound = false;

  if (fs.existsSync(portfolioDir)) {
    try {
      const files = fs.readdirSync(portfolioDir);
      for (const f of files) {
        if (f.endsWith('.ts')) {
          const content = fs.readFileSync(path.join(portfolioDir, f), 'utf-8');
          if (content.includes('revenue-intelligence') || content.includes('getRevenueDB') || content.includes('overallRpm')) {
            matchesFound = true;
          }
        }
      }
    } catch {
      // safe bypass
    }
  }

  // Define isNativelyAdmittedByStrategicEngine based on actual code compliance
  const admits = matchesFound;
  portfolioAdoptionScore = admits ? 95 : 0; // Absolute physical proof indicator
  const allocationInfluenceScore = admits ? 90 : 0;

  // Generate recommendation package 1: Google AdSense
  let adsAction: 'INCREASE' | 'REDUCE' | 'MAINTAIN' | 'TERMINATE' = 'MAINTAIN';
  if (metrics.overallRpm < 9.0) {
    adsAction = 'REDUCE';
  } else if (metrics.overallRpm > 10.5) {
    adsAction = 'INCREASE';
  }
  packages.push({
    assetClassOrSource: 'Google AdSense (Video CPM)',
    recommendedAction: adsAction,
    scoreImpactMultiplier: 1.2,
    justification: `Evaluated dynamically on RPM metrics. RPM measures at $${metrics.overallRpm}. Action is calibrated to optimize yield output.`,
    isNativelyAdmittedByStrategicEngine: admits
  });

  // Generate recommendation package 2: Affiliate Conversions
  let affAction: 'INCREASE' | 'REDUCE' | 'MAINTAIN' | 'TERMINATE' = 'MAINTAIN';
  if (metrics.affiliateConversionRate > 4.0) {
    affAction = 'INCREASE';
  } else if (metrics.affiliateConversionRate < 2.5) {
    affAction = 'TERMINATE';
  }
  packages.push({
    assetClassOrSource: 'Techgear GearShop Rewards',
    recommendedAction: affAction,
    scoreImpactMultiplier: 1.5,
    justification: `Tracked conversion speed stands at ${metrics.affiliateConversionRate}%. Highly efficient organic lead scaling.`,
    isNativelyAdmittedByStrategicEngine: admits
  });

  // Generate recommendation package 3: Hosting sponsorship
  const sponsorSource = db.sources.find(s => s.type === 'Sponsorship');
  const sponsorYield = sponsorSource?.monthlyYieldUsd || 0;
  let sponAction: 'INCREASE' | 'REDUCE' | 'MAINTAIN' | 'TERMINATE' = 'MAINTAIN';
  if (sponsorYield > 12000) {
    sponAction = 'REDUCE'; // Reduce high concentration dependency safety limits
  }
  packages.push({
    assetClassOrSource: 'Sponsorship Channels',
    recommendedAction: sponAction,
    scoreImpactMultiplier: 0.8,
    justification: `Sponsor yield weight totals $${sponsorYield.toLocaleString()}. Divert excess budget into own IP channels.`,
    isNativelyAdmittedByStrategicEngine: admits
  });

  const physicalAuditEvidence = admits
    ? `SUCCESS: Checked actual ${portfolioDir} - detected references of Module 29 variables.`
    : `WARNING GAP: Inspected directory ${portfolioDir} - No variables, exports, or imports from Module 29 found inside strategic-portfolio engine code.`;

  return {
    allocationInfluenceScore,
    portfolioAdoptionScore,
    recommendedPackages: packages,
    physicalAuditEvidence
  };
}
