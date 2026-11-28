import { getRevenueDB } from '../revenue-db.js';
import { calculateIngestedMetrics } from '../revenue-ingestion-engine.js';
import { capitalAuthorityDB } from './capital-authority-db.js';
import { CapitalAllocationProposal } from './capital-authority-types.js';

export interface PortfolioMetricTrace {
  portfolioName: string;
  allocatedWeightPercent: number;
  revenueGeneratedUsd: number;
  recommendedDelta: number;
}

export function compileAllocationProposals(): CapitalAllocationProposal[] {
  const metrics = calculateIngestedMetrics();
  const db = getRevenueDB();
  const existingProposals = capitalAuthorityDB.getProposals();

  // If we already have proposals for active niches, return them.
  // Otherwise, we calculate dynamic proposals from ingestion indicators.
  const sourceNiche = 'Tech News Network';
  const targetNiche = 'Cloud DevOps Tutorial Studio';
  
  const hasExistingPending = existingProposals.some(p => p.status === 'PENDING' || p.status === 'COUNCIL_REVIEW');

  if (!hasExistingPending) {
    // Propose shift based on RPM difference 
    const cpmDifference = Math.max(0, 12.50 - metrics.overallRpm);
    const recommendedShiftPercent = cpmDifference > 2 ? 15 : 10;
    
    capitalAuthorityDB.addProposal({
      sourceNiche,
      targetNiche,
      recommendedShiftPercent,
      actionType: 'INCREASE',
      roiMetric: 4.5,
      rpmMetric: metrics.overallRpm,
      retentionMetric: 85,
      justification: `Automated adapter optimization rule: DevOps high-RPM tutorials offer superior yield over baseline ${metrics.overallRpm} CPM indices.`,
      status: 'PENDING'
    });
  }

  return capitalAuthorityDB.getProposals();
}

export function compilePortfolioMetricTraces(): PortfolioMetricTrace[] {
  const metrics = calculateIngestedMetrics();
  return [
    {
      portfolioName: 'Tutorial & Education AI Engine',
      allocatedWeightPercent: 45,
      revenueGeneratedUsd: Math.round(metrics.overallRpm * 3500),
      recommendedDelta: 15
    },
    {
      portfolioName: 'News Syndication Feed Network',
      allocatedWeightPercent: 35,
      revenueGeneratedUsd: Math.round(metrics.overallRpm * 1100),
      recommendedDelta: -10
    },
    {
      portfolioName: 'Broad Lifestyle Media Vlogs',
      allocatedWeightPercent: 20,
      revenueGeneratedUsd: Math.round(metrics.overallRpm * 800),
      recommendedDelta: -5
    }
  ];
}
