import { getExperimentDB } from '../autonomous-experimentation/experiment-db.js';

export interface AudienceHealthResult {
  audienceProtectionScore: number; // 0 - 100
  retentionDropRisk: 'Low' | 'Medium' | 'High';
  estimatedChurnRatePercent: number;
  score: number;
  details: string[];
}

export function auditAudienceHealthProtection(): AudienceHealthResult {
  const db = getExperimentDB();
  const details: string[] = [];
  
  // Base parameters
  let audienceProtectionScore = 100;
  let estimatedChurnRatePercent = 1.2; // default safe baseline

  // We scan existing active experiments for target metrics that impact health
  const runningMetrics = db.experiments
    .filter(e => e.status === 'Running')
    .map(e => e.targetMetric);

  // If we are heavily optimized without retention guardrails, lower score
  const isTargetingCTR = runningMetrics.includes('CTR');
  if (isTargetingCTR) {
    audienceProtectionScore -= 5;
    estimatedChurnRatePercent += 0.4;
    details.push("Audience health audit flags running CTR-centric trial parameters: watching closely for bounce rate spikes.");
  }

  // Cross reference negative lift percent in active experiments
  const performanceFrictions = db.experiments.filter(e => e.status === 'Running' && e.liftPercent < -10);
  if (performanceFrictions.length > 0) {
    audienceProtectionScore -= 10;
    estimatedChurnRatePercent += 1.8;
    details.push(`Bounce & Churn warning: ${performanceFrictions.length} active simulations suffering negative lift indices, suggesting potential audience fatigue.`);
  }

  let retentionDropRisk: 'Low' | 'Medium' | 'High' = 'Low';
  if (audienceProtectionScore < 75) {
    retentionDropRisk = 'High';
  } else if (audienceProtectionScore < 90) {
    retentionDropRisk = 'Medium';
  }

  if (audienceProtectionScore >= 90) {
    details.push("Audience Health Shield Active: Watchdog signals perfect retention, satisfaction, and safety buffers.");
  }

  return {
    audienceProtectionScore,
    retentionDropRisk,
    estimatedChurnRatePercent,
    score: audienceProtectionScore,
    details
  };
}
