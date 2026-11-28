import { auditDoctrineCompliance, DoctrineAuditResult } from './doctrine-compliance-audit.js';
import { auditPolicyCompliance, PolicyAuditResult } from './policy-compliance-audit.js';
import { auditPortfolioCompliance, PortfolioAuditResult } from './portfolio-compliance-audit.js';
import { auditMemoryImpact, MemoryImpactResult } from './memory-impact-audit.js';
import { auditCertificationImpact, CertificationImpactResult } from './certification-impact-audit.js';
import { auditRiskMatrix, RiskMatrixResult } from './experiment-risk-matrix.js';
import { calculateExperimentGovernanceScore, GovernanceScoreReport } from './experiment-governance-score.js';
import { runGovernanceWatchdogCheck, GovernanceWatchdogSummary } from './experiment-governance-watchdog.js';

export interface UnifiedGovernanceReport {
  timestamp: string;
  doctrine: DoctrineAuditResult;
  policy: PolicyAuditResult;
  portfolio: PortfolioAuditResult;
  memory: MemoryImpactResult;
  certification: CertificationImpactResult;
  risk: RiskMatrixResult;
  score: GovernanceScoreReport;
  watchdog: GovernanceWatchdogSummary;
}

export function compileUnifiedGovernanceReport(): UnifiedGovernanceReport {
  return {
    timestamp: new Date().toISOString(),
    doctrine: auditDoctrineCompliance(),
    policy: auditPolicyCompliance(),
    portfolio: auditPortfolioCompliance(),
    memory: auditMemoryImpact(),
    certification: auditCertificationImpact(),
    risk: auditRiskMatrix(),
    score: calculateExperimentGovernanceScore(),
    watchdog: runGovernanceWatchdogCheck()
  };
}
