import { StrategicPolicy, PolicyConflict, PolicyScore, PolicyViolation } from './policy-types';

export function calculatePolicyScores(
  policies: StrategicPolicy[],
  conflicts: PolicyConflict[],
  violations: PolicyViolation[]
): PolicyScore {
  if (policies.length === 0) {
    return {
      id: `score-${Date.now()}`,
      policyAccuracy: 95.0,
      policyEnforcementReliability: 96.0,
      policyDriftRate: 0.0,
      policyConflictAccuracy: 100.0,
      timestamp: Date.now()
    };
  }

  // Drift rate is average driftScore of active policies
  const activeAndWarn = policies.filter(p => p.status === 'ACTIVE' || p.status === 'WARNING');
  const totalDrift = activeAndWarn.reduce((acc, p) => acc + p.driftScore, 0);
  const avgDrift = activeAndWarn.length > 0 ? totalDrift / activeAndWarn.length : 0;
  const policyDriftRate = Math.round(avgDrift * 10) / 10;

  // Accuracy penalty is proportional to policy violations that went unblocked or raised exceptions
  const criticalViolations = violations.filter(v => v.severity === 'CRITICAL');
  const accuracyPenalty = Math.min(25, criticalViolations.length * 5);
  const policyAccuracy = Math.max(70, Math.min(100, Math.round((100 - accuracyPenalty) * 10) / 10));

  // Enforcement reliability assesses the proportion of blocked/warned execution triggers
  const totalViolations = violations.length;
  const handledViolations = violations.filter(v => v.enforcedAction === "BLOCKED" || v.enforcedAction === "WARNED").length;
  const policyEnforcementReliability = totalViolations > 0 
    ? Math.round((handledViolations / totalViolations) * 100) 
    : 100.0;

  // Conflict score is percentage of resolved conflicts
  const totalConflicts = conflicts.length;
  const resolvedConflicts = conflicts.filter(c => c.resolved).length;
  const policyConflictAccuracy = totalConflicts > 0 
    ? Math.round((resolvedConflicts / totalConflicts) * 100) 
    : 100.0;

  return {
    id: `pol-sc-${Date.now()}`,
    policyAccuracy,
    policyEnforcementReliability,
    policyDriftRate,
    policyConflictAccuracy,
    timestamp: Date.now()
  };
}
