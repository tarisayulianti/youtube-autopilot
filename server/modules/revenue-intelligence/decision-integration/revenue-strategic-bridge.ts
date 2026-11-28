import { calculateIngestedMetrics } from '../revenue-ingestion-engine.js';
import { calculateRoiMetrics } from '../roi-engine.js';
import { compileRevenueRisks } from '../revenue-risk-engine.js';

export interface StrategicSignal {
  id: string;
  type: 'OPPORTUNITY' | 'THREAT' | 'RECOMMENDATION';
  title: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  metricSource: string;
  metricCurrentValue: number;
  strategicImpact: string;
}

export function compileStrategicSignals(): StrategicSignal[] {
  const metrics = calculateIngestedMetrics();
  const roi = calculateRoiMetrics();
  const risks = compileRevenueRisks();
  const signals: StrategicSignal[] = [];

  // 1. RPM Down threat
  if (metrics.overallRpm < 10) {
    signals.push({
      id: 'strat-sig-rpm-down',
      type: 'THREAT',
      title: 'CPM Yield Compression Alert',
      description: `Current CPM RPM has dropped to $${metrics.overallRpm}, which is below the optimal strategic threshold of $10.`,
      severity: 'HIGH',
      metricSource: 'AdSense RPM Engine',
      metricCurrentValue: metrics.overallRpm,
      strategicImpact: 'Will degrade monthly cashflow margin and decrease available autonomous marketing outlays.'
    });
  }

  // 2. Affiliate Conversion High opportunity
  if (metrics.affiliateConversionRate > 4.0) {
    signals.push({
      id: 'strat-sig-aff-high',
      type: 'OPPORTUNITY',
      title: 'Affiliate Payout Surge Trigger',
      description: `Affiliate conversion ratios stand at ${metrics.affiliateConversionRate}%, indicating highly effective content matching loops.`,
      severity: 'MEDIUM',
      metricSource: 'Affiliate Conversion Engine',
      metricCurrentValue: metrics.affiliateConversionRate,
      strategicImpact: 'Provides high-volume self-reinforcing organic marketing payout channels with no upfront programmatic ad cost.'
    });
  }

  // 3. Sponsorship Concentration threat
  const activeRisks = risks.risksList || [];
  const sponsorRisk = activeRisks.find(r => r.riskType === 'SponsorDependency');
  if (sponsorRisk && !sponsorRisk.isMitigated) {
    signals.push({
      id: 'strat-sig-sponsor-conc',
      type: 'THREAT',
      title: 'High Sponsor Yield Concentration Risk',
      description: 'Single sponsorship contracts exceed 45% of composite revenue streams and create financial sensitivity cascades.',
      severity: 'CRITICAL',
      metricSource: 'Sponsorship Concentration Guard',
      metricCurrentValue: 45,
      strategicImpact: 'A contract cancellation will trigger severe cash reserves drawdown and stop strategic expansion pipelines.'
    });
  } else {
    signals.push({
      id: 'strat-sig-sponsor-ok',
      type: 'RECOMMENDATION',
      title: 'Sponsorship Yield Stabilization Matrix',
      description: 'Sponsor dependency rates are moderate. Proactively allocate yield into self-sponsored premium products.',
      severity: 'LOW',
      metricSource: 'Sponsorship Engine',
      metricCurrentValue: 25,
      strategicImpact: 'Protects the system against third-party advertiser veto risks.'
    });
  }

  // 4. Spending ROI opportunity
  if (roi.portfolioRoiPercent > 2000) {
    signals.push({
      id: 'strat-sig-roi-high',
      type: 'RECOMMENDATION',
      title: 'Accelerate Core Capital Reinvestment',
      description: `Composite Portfolio ROI exceeds +${roi.portfolioRoiPercent}%. This indicates highly fertile media avenues.`,
      severity: 'MEDIUM',
      metricSource: 'Compound ROI Engine',
      metricCurrentValue: roi.portfolioRoiPercent,
      strategicImpact: 'Sells the justification to expand immediate micro-campaign outlays.'
    });
  }

  return signals;
}
