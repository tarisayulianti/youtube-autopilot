import { compileAuthorizationLedger } from './authorization-ledger-engine.js';
import { calculateApprovalExpirations } from './approval-expiration-engine.js';
import { verifyPrerequisiteCertifications } from './authorization-verification-engine.js';

export interface WatchdogSentryIncident {
  incidentId: string;
  severity: 'CRITICAL' | 'WARNING' | 'CLEAR';
  violationType: 'EXPIRED_APPROVAL_SAMPLED' | 'CERTIFICATION_DRIFT' | 'GOVERNANCE_BYPASS_ATTEMPT' | 'STALE_RECOMMENDATION' | 'SIGNATURE_INCONSISTENCY' | 'ALL_SYSTEMS_OPERATIONAL';
  affectedId: string;
  incidentLog: string;
}

/**
 * Validates logical system integrity for any executive bypass or corruption risks.
 */
export function auditApprovalWorkflow(): WatchdogSentryIncident[] {
  const incidents: WatchdogSentryIncident[] = [];
  const ledger = compileAuthorizationLedger();
  const expirations = calculateApprovalExpirations();
  const prereqs = verifyPrerequisiteCertifications();

  ledger.forEach(record => {
    const candidateId = record.candidateId;
    const exp = expirations.find(e => e.candidateId === candidateId);
    const pre = prereqs.find(p => p.candidateId === candidateId);

    // Rule 1: Flag expired approvals that bypass verification
    if (exp?.isExpired && record.authorizationState === 'APPROVED') {
      incidents.push({
        incidentId: `INC-${Math.floor(Math.random() * 9000) + 1000}`,
        severity: 'CRITICAL',
        violationType: 'EXPIRED_APPROVAL_SAMPLED',
        affectedId: candidateId,
        incidentLog: `Candidate ${candidateId} was marked APPROVED despite expiration of its 30-day temporal lock.`
      });
    }

    // Rule 2: Certification Drift (Category AC failed but ledger shows APPROVED)
    if (pre && !pre.prerequisitesMet && record.authorizationState === 'APPROVED') {
      incidents.push({
        incidentId: `INC-${Math.floor(Math.random() * 9000) + 1000}`,
        severity: 'CRITICAL',
        violationType: 'GOVERNANCE_BYPASS_ATTEMPT',
        affectedId: candidateId,
        incidentLog: `Unauthorized attempt! Candidate ${candidateId} approved without prerequisite Category AC verification signoff.`
      });
    }

    // Rule 3: Stale recommendations (issued too far back, e.g., > 15 days)
    if (exp && exp.daysRemaining < 10) {
      incidents.push({
        incidentId: `INC-${Math.floor(Math.random() * 9000) + 1000}`,
        severity: 'WARNING',
        violationType: 'STALE_RECOMMENDATION',
        affectedId: candidateId,
        incidentLog: `Candidate ${candidateId} decision window is entering stale zone. Only ${exp.daysRemaining} days remaining till auto-invalidation.`
      });
    }

    // Rule 4: Signature check validation
    if (record.authorizationState === 'APPROVED' && (!record.cryptographicSignature || record.cryptographicSignature === 'UNSIGNED')) {
      incidents.push({
        incidentId: `INC-${Math.floor(Math.random() * 9000) + 1000}`,
        severity: 'CRITICAL',
        violationType: 'SIGNATURE_INCONSISTENCY',
        affectedId: candidateId,
        incidentLog: `Security fault: Candidate ${candidateId} lacks a valid Board signature hash.`
      });
    }
  });

  if (incidents.length === 0) {
    incidents.push({
      incidentId: 'INC-SEC-OK-01',
      severity: 'CLEAR',
      violationType: 'ALL_SYSTEMS_OPERATIONAL',
      affectedId: 'ALL',
      incidentLog: 'Executive authorization ledger matches compliance and signature patterns perfectly.'
    });
  }

  return incidents;
}
