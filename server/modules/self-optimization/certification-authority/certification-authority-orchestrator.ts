import { evaluateGlobalCertifications, CategoryCertification } from './global-certification-engine.js';
import { verifyCertificationConsistency, ConsistencyReport } from './certification-consistency-engine.js';
import { evaluateReadinessAuthority, ReadinessAuthorityResult } from './readiness-authority-engine.js';
import { auditGovernanceCompliance, GovernanceAuditResult } from './governance-compliance-engine.js';
import { runCertificationWatchdog, WatchdogAlert } from './certification-watchdog.js';

export interface ComprehensiveCertificationReport {
  timestamp: string;
  globalCertifications: CategoryCertification[];
  consistency: ConsistencyReport;
  governance: GovernanceAuditResult;
  watchdogAlerts: WatchdogAlert[];
  readiness: ReadinessAuthorityResult;
}

export function compileGlobalCertificationReport(): ComprehensiveCertificationReport {
  const globalCertifications = evaluateGlobalCertifications();
  const consistency = verifyCertificationConsistency(globalCertifications);
  const governance = auditGovernanceCompliance();
  const watchdogAlerts = runCertificationWatchdog(globalCertifications);
  
  const warningsCount = watchdogAlerts.filter(a => a.severity === 'CRITICAL' || a.severity === 'WARNING').length;
  const readiness = evaluateReadinessAuthority(consistency.continuityVerified, warningsCount);

  return {
    timestamp: new Date().toISOString(),
    globalCertifications,
    consistency,
    governance,
    watchdogAlerts,
    readiness
  };
}
