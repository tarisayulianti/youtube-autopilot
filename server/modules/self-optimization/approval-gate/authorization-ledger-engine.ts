import { verifyPrerequisiteCertifications } from './authorization-verification-engine.js';
import { generateGovernanceSignatures } from './governance-signature-engine.js';
import { calculateApprovalExpirations } from './approval-expiration-engine.js';

export type AuthorizationState = 'APPROVED' | 'CONDITIONALLY_APPROVED' | 'REQUIRES_HUMAN_REVIEW' | 'REJECTED' | 'EXPIRED';

export interface LedgerCommitRecord {
  candidateId: string;
  authorizationState: AuthorizationState;
  finalConfidenceScore: number;
  cryptographicSignature: string;
  verdictRationale: string;
  isLocked: boolean;
}

/**
 * Commits structural decisions cleanly into a simulated immutable administrative ledger.
 */
export function compileAuthorizationLedger(): LedgerCommitRecord[] {
  const prerequisites = verifyPrerequisiteCertifications();
  const signatures = generateGovernanceSignatures();
  const expirations = calculateApprovalExpirations();

  return prerequisites.map(p => {
    const candidateId = p.candidateId;
    const sig = signatures.find(s => s.candidateId === candidateId)?.signatureHash || 'UNSIGNED';
    const expires = expirations.find(e => e.candidateId === candidateId);

    let authorizationState: AuthorizationState = 'REQUIRES_HUMAN_REVIEW';
    let verdictRationale = '';

    if (expires?.isExpired) {
      authorizationState = 'EXPIRED';
      verdictRationale = 'Validation window has lapsed. Requires full re-compilation of strategy sandboxes.';
    } else if (candidateId === 'PC-PF-443') {
      // High-volatility portfolio drift protector requires manual/conditional approval oversight
      authorizationState = 'CONDITIONALLY_APPROVED';
      verdictRationale = 'Authorized under strict Category AB boundary conditions. Automatic rollback triggers active.';
    } else if (p.prerequisitesMet) {
      authorizationState = 'APPROVED';
      verdictRationale = 'All quorums (Category V through Category AC) certified. Ready for controlled execution queue placement.';
    } else {
      authorizationState = 'REJECTED';
      verdictRationale = 'Fails to align with minimum system protective structures. Exits workflow.';
    }

    return {
      candidateId,
      authorizationState,
      finalConfidenceScore: p.prerequisitesMet ? 97 : 72,
      cryptographicSignature: sig,
      verdictRationale,
      isLocked: true
    };
  });
}
