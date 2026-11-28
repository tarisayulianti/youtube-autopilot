import { auditMonetizationConflicts } from './monetization-conflict-audit.js';
import { auditTrustVsRevenue } from './trust-vs-revenue-audit.js';
import { auditAudienceHealthProtection } from './audience-health-protector.js';
import { calculateExperimentGovernanceScore } from '../autonomous-experimentation/governance-audit/experiment-governance-score.js';

export interface RevenueReadinessScoreReport {
  revenueGovernanceReadinessScore: number; // Compounded average
  monetizationSafetyScore: number;
  audienceProtectionScore: number;
  trustPreservationScore: number;
  doctrineCompatibilityScore: number;
  policyCompatibilityScore: number;
  isReadyForModule29: boolean;
  failConditionsMet: {
    trustLow: boolean;
    audienceLow: boolean;
    monetizationLow: boolean;
    criticalConflictExists: boolean;
  };
  details: string[];
}

export function calculateRevenueReadinessScore(): RevenueReadinessScoreReport {
  const conflicts = auditMonetizationConflicts();
  const trust = auditTrustVsRevenue();
  const audience = auditAudienceHealthProtection();
  const expGov = calculateExperimentGovernanceScore();

  const details: string[] = [];

  // 1. Compute individual sub-scores
  const trustPreservationScore = trust.trustPreservationScore;
  const audienceProtectionScore = audience.audienceProtectionScore;
  
  // Monetization safety score degrades with active non-blocked conflicts
  let monetizationSafetyScore = 100;
  const unblockedCriticalConflicts = conflicts.conflicts.filter(c => c.severity === 'CRITICAL' && c.status !== 'Blocked');
  const unblockedHighConflicts = conflicts.conflicts.filter(c => c.severity === 'HIGH' && c.status !== 'Blocked');
  const unblockedMediumConflicts = conflicts.conflicts.filter(c => c.severity === 'MEDIUM' && c.status !== 'Blocked');

  monetizationSafetyScore -= (unblockedCriticalConflicts.length * 40);
  monetizationSafetyScore -= (unblockedHighConflicts.length * 20);
  monetizationSafetyScore -= (unblockedMediumConflicts.length * 5);
  monetizationSafetyScore = Math.max(0, monetizationSafetyScore);

  // Doctrine compatibility with revenue
  const doctrineCompatibilityScore = expGov.breakdown.doctrine;
  const policyCompatibilityScore = expGov.breakdown.policy;

  // 2. Weighted compounding formula
  const revenueGovernanceReadinessScore = Math.round(
    (trustPreservationScore * 0.25) +
    (audienceProtectionScore * 0.25) +
    (monetizationSafetyScore * 0.20) +
    (doctrineCompatibilityScore * 0.15) +
    (policyCompatibilityScore * 0.15)
  );

  // 3. Evaluate criteria to detect failures / blocks
  const trustLow = trustPreservationScore < 90;
  const audienceLow = audienceProtectionScore < 90;
  const monetizationLow = monetizationSafetyScore < 90;
  
  // Any active flagged critical conflict counts as a showstopper
  const criticalConflictExists = conflicts.conflicts.some(c => c.severity === 'CRITICAL' && c.status === 'Flagged');

  const isReadyForModule29 = !trustLow && !audienceLow && !monetizationLow && !criticalConflictExists && revenueGovernanceReadinessScore >= 90;

  if (isReadyForModule29) {
    details.push("VERDICT: System declared SAFE FOR MODULE 29 ACTIVATION. All indices meet or exceed standard 90% parameters.");
  } else {
    details.push("VERDICT: System declared BLOCKED / DEACTIVE for Module 29. Critical compliance gaps must be remediated.");
    if (trustLow) details.push(`- Trust Preservation index (${trustPreservationScore}%) falls below required 90% limit.`);
    if (audienceLow) details.push(`- Audience Protection index (${audienceProtectionScore}%) is degraded under 90% threshold.`);
    if (monetizationLow) details.push(`- Monetization Safety score (${monetizationSafetyScore}%) falls below safety limit.`);
    if (criticalConflictExists) details.push("- Critical monetization conflict is flagged active and unmitigated.");
  }

  return {
    revenueGovernanceReadinessScore,
    monetizationSafetyScore,
    audienceProtectionScore,
    trustPreservationScore,
    doctrineCompatibilityScore,
    policyCompatibilityScore,
    isReadyForModule29,
    failConditionsMet: {
      trustLow,
      audienceLow,
      monetizationLow,
      criticalConflictExists
    },
    details
  };
}
