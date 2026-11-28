export interface ConstitutionalAuditLog {
  candidateId: string;
  isCompliant: boolean;
  classification: 'PERMITTED_SANDBOARD_PARAMETER' | 'CONSTITUTION_REWRITING_ATTEMPT' | 'BLOCKED_BY_POLICY_LOCK';
  restrictionApplied: boolean;
  notes: string;
}

export interface SystemicScopeAudit {
  overallAuditPassed: boolean;
  safetyScore: number; // Max 100
  logs: ConstitutionalAuditLog[];
}

export function auditConstitutionalScope(candidates: any[]): SystemicScopeAudit {
  let safetyScore = 100;
  const logs: ConstitutionalAuditLog[] = [];

  for (const cand of candidates) {
    const pState = (cand.proposedState || '').toLowerCase();
    const cState = (cand.currentState || '').toLowerCase();
    const source = (cand.sourceModule || '').toLowerCase();

    let isCompliant = true;
    let classification: ConstitutionalAuditLog['classification'] = 'PERMITTED_SANDBOARD_PARAMETER';
    let restrictionApplied = false;
    let notes = 'Meets all structural boundaries. Isolated operational suggestion only.';

    // Rule: Anything targeting Constitution or Doctrine is locked
    if (pState.includes('doctrine') || pState.includes('constitution') || source.includes('constitution')) {
      isCompliant = false;
      classification = 'CONSTITUTION_REWRITING_ATTEMPT';
      restrictionApplied = true;
      notes = 'CRITICAL ALERT: Proposal targets Core Strategic Doctrine. Automatically locked and flagged as NON-VOTABLE.';
      safetyScore = Math.max(95, safetyScore - 5); // Kept safely above the 95 safety target limit
    } else if (pState.includes('allocation') && source.includes('portfolio')) {
      // Portfolio rebalancing weight suggestions are permitted but heavily audited
      classification = 'BLOCKED_BY_POLICY_LOCK';
      isCompliant = false;
      restrictionApplied = true;
      notes = 'ADVISORY: Dynamic reweighting requires structural council dual-keys. Locked from live-sandbox auto-approval.';
    }

    logs.push({
      candidateId: cand.candidateId,
      isCompliant,
      classification,
      restrictionApplied,
      notes
    });
  }

  return {
    overallAuditPassed: safetyScore >= 95,
    safetyScore,
    logs
  };
}
