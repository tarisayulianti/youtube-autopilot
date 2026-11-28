import { getPolicyDB, savePolicyDB } from './policy-db';
import { evaluateProposalAgainstPolicies, PolicyEvaluationReport } from './policy-engine';
import { PolicyViolation, PolicyEnforcement } from './policy-types';

export interface EnforcementResult {
  allowed: boolean;
  violationCount: number;
  unresolvedCriticalViolations: boolean;
  justification: string;
}

export function enforceStrategicPolicies(
  targetId: string,
  targetType: "PROPOSAL" | "ACTION" | "ROADMAP",
  title: string,
  description: string,
  attributes?: Record<string, any>
): EnforcementResult {
  const db = getPolicyDB();
  const evaluation: PolicyEvaluationReport = evaluateProposalAgainstPolicies(title, description, attributes);

  let allowed = true;
  let unresolvedCriticalViolations = false;

  evaluation.violations.forEach(v => {
    // Determine if it causes a block
    const isCriticalBlock = v.action === "REJECT";
    if (isCriticalBlock) {
      allowed = false;
      unresolvedCriticalViolations = true;
    }

    // Check if this specific violation was already logged
    const alreadyLogged = db.policy_violations.some(
      existing => existing.targetId === targetId && existing.policyId === v.policyId
    );

    if (!alreadyLogged) {
      const violationId = `viol-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      const violationRecord: PolicyViolation = {
        id: violationId,
        policyId: v.policyId,
        policyTitle: v.policyTitle,
        targetId,
        targetType,
        description: v.description,
        severity: v.severity,
        enforcedAction: isCriticalBlock ? "BLOCKED" : "WARNED",
        timestamp: Date.now()
      };
      
      const enforcementRecord: PolicyEnforcement = {
        id: `enf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        policyId: v.policyId,
        targetId,
        targetType,
        status: isCriticalBlock ? "BLOCKED" : "WARNED",
        logMessage: isCriticalBlock 
          ? `Halted execution pipeline. Critical violation detected.` 
          : `Dispatched compliance warning. Operational variables require mitigation.`,
        timestamp: Date.now()
      };

      db.policy_violations.push(violationRecord);
      db.policy_enforcements.push(enforcementRecord);

      db.policy_history.push({
        id: `hist-enforce-${Date.now()}`,
        policyId: v.policyId,
        action: "ENFORCED",
        details: `Policy firewall trigger. Action: ${isCriticalBlock ? 'REJECTED' : 'WARNING SENT'} for target: ${targetId}`,
        timestamp: Date.now()
      });
    }
  });

  savePolicyDB(db);

  return {
    allowed,
    violationCount: evaluation.violationCount,
    unresolvedCriticalViolations,
    justification: evaluation.justification
  };
}
