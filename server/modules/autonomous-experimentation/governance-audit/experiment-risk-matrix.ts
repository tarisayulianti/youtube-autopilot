import { getExperimentDB } from '../experiment-db.js';

export type RiskTier = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface ExperimentRiskProfile {
  id: string;
  name: string;
  score: number;
  tier: RiskTier;
  riskFactors: string[];
  escalationRequired: boolean;
}

export interface RiskMatrixResult {
  score: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  profiles: ExperimentRiskProfile[];
  details: string[];
}

export function auditRiskMatrix(): RiskMatrixResult {
  const db = getExperimentDB();
  const details: string[] = [];

  const profiles: ExperimentRiskProfile[] = [];
  let criticalCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;

  db.experiments.forEach(exp => {
    let score = exp.riskScore || 0;
    const riskFactors: string[] = [];
    let escalationRequired = false;

    // Evaluate budget multipliers
    if (exp.budgetLimit > 750) {
      score += 15;
      riskFactors.push("High Budget Limit Allocation");
    }

    // Evaluate targets
    if (exp.targetMetric === 'ViewerEngagement' || exp.targetMetric === 'AudienceGrowth') {
      score += 10;
      riskFactors.push("Direct Audience Interface");
    }

    // Evaluate live volatility
    if (exp.status === 'Running' && exp.liftPercent < -25) {
      score += 25;
      riskFactors.push("Live Engagement Volatility");
    }

    // Determine tier
    let tier: RiskTier = 'LOW';
    if (score >= 85) {
      tier = 'CRITICAL';
      criticalCount++;
      escalationRequired = true;
      riskFactors.push("Critical Risk Level Breached");
    } else if (score >= 60) {
      tier = 'HIGH';
      highCount++;
      escalationRequired = true;
    } else if (score >= 35) {
      tier = 'MEDIUM';
      mediumCount++;
    } else {
      tier = 'LOW';
      lowCount++;
    }

    profiles.push({
      id: exp.id,
      name: exp.name,
      score: Math.min(100, score),
      tier,
      riskFactors,
      escalationRequired
    });

    if (escalationRequired) {
      details.push(`Risk Alert [${exp.id}]: '${exp.name}' categorized as ${tier} risk (${score} pts). Automated warning escalated to Governor Watchdog.`);
    }
  });

  const total = db.experiments.length;
  const compositeRiskScore = total > 0 
    ? Math.max(0, 100 - (criticalCount * 25) - (highCount * 10) - (mediumCount * 2))
    : 100;

  if (criticalCount === 0 && highCount === 0) {
    details.push("All ongoing simulations successfully mapped within certified low and medium risk operating boundaries.");
  }

  return {
    score: compositeRiskScore,
    criticalCount,
    highCount,
    mediumCount,
    lowCount,
    profiles,
    details
  };
}
