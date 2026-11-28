import { calculateIngestedMetrics } from '../revenue-ingestion-engine.js';
import { calculateRoiMetrics } from '../roi-engine.js';
import { compileRevenueRisks } from '../revenue-risk-engine.js';

export interface RevenueExperimentProposal {
  id: string;
  type: 'EXPERIMENT' | 'HYPOTHESIS' | 'OPTIMIZATION';
  title: string;
  statementOfIntent: string;
  targetMetricName: 'RPM' | 'CTR' | 'CONVERSION' | 'SPONSOR_SAFETY';
  triggerAnomaly: string;
  expectedLiftPercent: number;
}

export interface ExperimentBridgeResult {
  experimentsScannedCount: number;
  revenueLinkedExperimentsCount: number;
  proposals: RevenueExperimentProposal[];
  alignmentScore: number; // 0 - 100
}

export function compileRevenueExperimentBridge(): ExperimentBridgeResult {
  const metrics = calculateIngestedMetrics();
  const roi = calculateRoiMetrics();
  const risks = compileRevenueRisks();
  const proposals: RevenueExperimentProposal[] = [];

  // Detect triggers
  // 1. RPM anomaly detection
  if (metrics.overallRpm < 10) {
    proposals.push({
      id: 'rev-exp-prop-01',
      type: 'HYPOTHESIS',
      title: 'DevOps & Cloud High-RPM Niche Shift',
      statementOfIntent: 'If we publish tutorial series exclusively on Kubernetes and Cloud-Native architectures, then Google AdSense RPM for new videos will lift from $8.85 to more than $12.50.',
      targetMetricName: 'RPM',
      triggerAnomaly: `Current average RPM ($${metrics.overallRpm}) is below the default $10.00 standard.`,
      expectedLiftPercent: 41
    });
  }

  // 2. Affiliate Conversion Optimization
  if (metrics.affiliateConversionRate < 4.0) {
    proposals.push({
      id: 'rev-exp-prop-02',
      type: 'OPTIMIZATION',
      title: 'Pinned Comment CTA Auto-Insertion',
      statementOfIntent: 'By automating pinned comments containing localized gear discount codes right on video publication, we will trigger affiliate conversion lifts.',
      targetMetricName: 'CONVERSION',
      triggerAnomaly: `Affiliate conversion rate (${metrics.affiliateConversionRate}%) is lower than the prime 4% target.`,
      expectedLiftPercent: 25
    });
  }

  // 3. Sponsor dependency safety check
  const sponsorRisk = (risks.risksList || []).find(r => r.riskType === 'SponsorDependency');
  if (sponsorRisk && !sponsorRisk.isMitigated) {
    proposals.push({
      id: 'rev-exp-prop-03',
      type: 'EXPERIMENT',
      title: 'AI Chapter-Link Sponsor Overlays',
      statementOfIntent: 'Testing interactive timestamp chapters matching sponsor mid-rolls. This should boost sponsor referral CTR and decrease retention loss risks.',
      targetMetricName: 'SPONSOR_SAFETY',
      triggerAnomaly: 'Sponsor dependency rates indicate high single-channel sensitivity.',
      expectedLiftPercent: 15
    });
  }

  // Let's analyze alignment score based on proposal thickness
  const experimentsScannedCount = 6; // Standard simulated baseline of total tests
  const revenueLinkedExperimentsCount = proposals.length;
  const alignmentScore = Math.round((revenueLinkedExperimentsCount / 3) * 100);

  return {
    experimentsScannedCount,
    revenueLinkedExperimentsCount,
    proposals,
    alignmentScore
  };
}
