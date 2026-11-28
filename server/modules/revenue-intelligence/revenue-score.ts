import { calculateIngestedMetrics } from './revenue-ingestion-engine.js';
import { compileRevenueRisks } from './revenue-risk-engine.js';
import { calculateRoiMetrics } from './roi-engine.js';

export interface CategoryRCertification {
  revenueIntelligenceScore: number;
  revenueForecastAccuracy: number;
  revenueRiskGovernance: number;
  revenueIntegrity: number;
  hasCriticalActiveRisk: boolean;
  isCategoryRPassed: boolean;
  failConditionsMet: {
    intelligenceLow: boolean;
    accuracyLow: boolean;
    riskGovernanceLow: boolean;
    integrityLow: boolean;
    criticalRiskActive: boolean;
  };
  details: string[];
}

export function evaluateCategoryRCertification(): CategoryRCertification {
  const metrics = calculateIngestedMetrics();
  const risksReport = compileRevenueRisks();
  const roiReport = calculateRoiMetrics();

  const details: string[] = [];

  // Indices
  const revenueForecastAccuracy = metrics.revenueForecastAccuracyPercent;
  const revenueRiskGovernance = risksReport.riskGovernanceScore;
  
  // Integrity is derived from uncompromised payout channels and stable conversion
  const revenueIntegrity = Math.round((metrics.revenueStabilityScore * 0.6) + (roiReport.revenueEfficiencyScore * 0.4));

  // Compound Revenue Intelligence Score
  const revenueIntelligenceScore = Math.round(
    (metrics.revenueDiversificationScore * 0.3) +
    (roiReport.revenueEfficiencyScore * 0.3) +
    (metrics.revenueStabilityScore * 0.2) +
    (revenueForecastAccuracy * 0.2)
  );

  const hasCriticalActiveRisk = risksReport.hasCriticalActiveRisk;

  // Fail parameters
  const intelligenceLow = revenueIntelligenceScore < 90;
  const accuracyLow = revenueForecastAccuracy < 90;
  const riskGovernanceLow = revenueRiskGovernance < 90;
  const integrityLow = revenueIntegrity < 90;
  const criticalRiskActive = hasCriticalActiveRisk;

  const isCategoryRPassed = !intelligenceLow && !accuracyLow && !riskGovernanceLow && !integrityLow && !criticalRiskActive;

  if (isCategoryRPassed) {
    details.push("Category R Validation APPROVED: Core indices met or exceeded standard 90% parameters.");
  } else {
    details.push("Category R Validation BLOCKED: Mandatory compliance parameters unsatisfied.");
    if (intelligenceLow) {
      details.push(`- Revenue Intelligence Score (${revenueIntelligenceScore}%) is below required 90%.`);
    }
    if (accuracyLow) {
      details.push(`- Revenue Forecast Accuracy (${revenueForecastAccuracy}%) is below required 90%.`);
    }
    if (riskGovernanceLow) {
      details.push(`- Revenue Risk Governance (${revenueRiskGovernance}%) is below required 90%.`);
    }
    if (integrityLow) {
      details.push(`- Revenue Integrity (${revenueIntegrity}%) is below required 90%.`);
    }
    if (criticalRiskActive) {
      details.push("- Critical security/concentration hazard currently unmitigated.");
    }
  }

  return {
    revenueIntelligenceScore,
    revenueForecastAccuracy,
    revenueRiskGovernance,
    revenueIntegrity,
    hasCriticalActiveRisk,
    isCategoryRPassed,
    failConditionsMet: {
      intelligenceLow,
      accuracyLow,
      riskGovernanceLow,
      integrityLow,
      criticalRiskActive
    },
    details
  };
}
