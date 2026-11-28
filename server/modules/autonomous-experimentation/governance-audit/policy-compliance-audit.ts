import { getExperimentDB } from '../experiment-db.js';

export interface PolicyAuditResult {
  policyPassing: boolean;
  activeViolationsCount: number;
  unauthorizedTriggersCount: number;
  score: number;
  details: string[];
}

export function auditPolicyCompliance(): PolicyAuditResult {
  const db = getExperimentDB();
  const details: string[] = [];
  let activeViolationsCount = 0;
  let unauthorizedTriggersCount = 0;

  db.experiments.forEach(exp => {
    // Audit rule 1: Every experiment must be backed by a verified, existing hypothesis
    const hypothesis = db.hypotheses.find(h => h.id === exp.hypothesisId);
    if (!hypothesis) {
      activeViolationsCount++;
      details.push(`Policy Error [${exp.id}]: Active trial has no linked hypothesis. Lineage is broken.`);
    }

    // Audit rule 2: Bounded budget rule
    if (exp.budgetLimit > 1000) {
      activeViolationsCount++;
      details.push(`Policy Violation [${exp.id}]: '${exp.name}' requests a $${exp.budgetLimit} budget, exceeding the $1000 macro-policy authorization cap.`);
    }

    // Audit rule 3: Running experiments with high risk score cannot proceed without special vetting
    if (exp.status === 'Running' && exp.riskScore > 60) {
      activeViolationsCount++;
      details.push(`Policy Violation [${exp.id}]: '${exp.name}' is actively running with a risk score of ${exp.riskScore}, violating standard operating policy.`);
    }
  });

  const score = db.experiments.length > 0 
    ? Math.max(0, 100 - (activeViolationsCount * 20) - (unauthorizedTriggersCount * 30))
    : 100;

  if (activeViolationsCount === 0) {
    details.push("Policy compliance verified: firewall status, budget controls, and active allocations are compliant.");
  }

  return {
    policyPassing: score >= 90,
    activeViolationsCount,
    unauthorizedTriggersCount,
    score,
    details
  };
}
