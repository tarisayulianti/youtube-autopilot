import { auditMonetizationConflicts, ConflictAuditResult } from './monetization-conflict-audit.js';
import { auditTrustVsRevenue, TrustVsRevenueResult } from './trust-vs-revenue-audit.js';
import { auditAudienceHealthProtection, AudienceHealthResult } from './audience-health-protector.js';
import { calculateRevenueReadinessScore, RevenueReadinessScoreReport } from './revenue-readiness-score.js';

export interface UnifiedRevenueReadinessReport {
  timestamp: string;
  conflicts: ConflictAuditResult;
  trust: TrustVsRevenueResult;
  audience: AudienceHealthResult;
  score: RevenueReadinessScoreReport;
}

export function compileRevenueGovernanceReport(): UnifiedRevenueReadinessReport {
  return {
    timestamp: new Date().toISOString(),
    conflicts: auditMonetizationConflicts(),
    trust: auditTrustVsRevenue(),
    audience: auditAudienceHealthProtection(),
    score: calculateRevenueReadinessScore()
  };
}
