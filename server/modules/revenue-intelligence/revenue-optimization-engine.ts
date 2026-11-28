import { calculateIngestedMetrics } from './revenue-ingestion-engine.js';
import { compileRevenueRisks } from './revenue-risk-engine.js';

export interface OptimRecommendation {
  id: string;
  category: string;
  recommendationText: string;
  estimatedRevenueImpactUsd: number;
  priority: 'High' | 'Medium' | 'Low';
}

export function generateRevenueOptimizations(): OptimRecommendation[] {
  const metrics = calculateIngestedMetrics();
  const risksReport = compileRevenueRisks();
  const recommendations: OptimRecommendation[] = [];

  // Suggest sponsorship diversification if high dependency index
  const highDependencies = risksReport.risksList.some(r => r.riskType === 'SponsorDependency' && !r.isMitigated);
  if (highDependencies) {
    recommendations.push({
      id: 'opt-rec-1',
      category: 'Sponsorship diversification',
      recommendationText: 'Split current lead mid-roll contract value into 3 separate co-sponsorship tiers to protect against sponsor churning.',
      estimatedRevenueImpactUsd: 2200,
      priority: 'High'
    });
  }

  // Suggest improving RPM vertical
  if (metrics.overallRpm < 10) {
    recommendations.push({
      id: 'opt-rec-2',
      category: 'RPM Elevation',
      recommendationText: 'Redirect upcoming educational videos into Cloud Operations and AI architectures to capture top-tier advertiser bids.',
      estimatedRevenueImpactUsd: 3400,
      priority: 'High'
    });
  }

  // General conversion boost recommendations
  recommendations.push({
    id: 'opt-rec-3',
    category: 'Affiliate Conversions',
    recommendationText: 'Leverage automated pinned comment loops containing contextual affiliate offers in published videos.',
    estimatedRevenueImpactUsd: 950,
    priority: 'Medium'
  });

  return recommendations;
}
