import { StrategicPolicy, PolicyConflict, PolicyScore, PolicyViolation } from './policy-types';

export function calculatePolicyScores(
  policies: StrategicPolicy[],
  conflicts: PolicyConflict[],
  violations: PolicyViolation[]
): PolicyScore {
  // K4 — DULU: daftar kosong mengembalikan 95/96/0/100 karangan
  // (drift 0.0 menyamar jadi "tidak ada drift").
  // Sekarang: tidak ada policy = tidak ada yang terukur -> semua null.
  if (policies.length === 0) {
    return {
      id: `score-${Date.now()}`,
      policyAccuracy: null,
      policyEnforcementReliability: null,
      policyDriftRate: null,
      policyConflictAccuracy: null,
      timestamp: Date.now()
    };
  }

  // Drift rate is average driftScore of active policies
  // — null bila tidak ada policy ACTIVE/WARNING yang drift-nya bisa diukur.
  const activeAndWarn = policies.filter(p => p.status === 'ACTIVE' || p.status === 'WARNING');
  const totalDrift = activeAndWarn.reduce((acc, p) => acc + p.driftScore, 0);
  const policyDriftRate: number | null = activeAndWarn.length > 0 ? Math.round((totalDrift / activeAndWarn.length) * 10) / 10 : null;

  // Accuracy penalty is proportional to policy violations that went unblocked or raised exceptions
  const criticalViolations = violations.filter(v => v.severity === 'CRITICAL');
  const accuracyPenalty = Math.min(25, criticalViolations.length * 5);
  const policyAccuracy = Math.max(70, Math.min(100, Math.round((100 - accuracyPenalty) * 10) / 10));

  // Enforcement reliability assesses the proportion of blocked/warned execution triggers
  // — null bila belum ada violation yang bisa dinilai (dulu: 100.0 karangan).
  const totalViolations = violations.length;
  const handledViolations = violations.filter(v => v.enforcedAction === "BLOCKED" || v.enforcedAction === "WARNED").length;
  const policyEnforcementReliability: number | null = totalViolations > 0
    ? Math.round((handledViolations / totalViolations) * 100)
    : null;

  // Conflict score is percentage of resolved conflicts
  // — null bila belum ada konflik yang bisa dinilai (dulu: 100.0 karangan).
  const totalConflicts = conflicts.length;
  const resolvedConflicts = conflicts.filter(c => c.resolved).length;
  const policyConflictAccuracy: number | null = totalConflicts > 0
    ? Math.round((resolvedConflicts / totalConflicts) * 100)
    : null;

  return {
    id: `pol-sc-${Date.now()}`,
    policyAccuracy,
    policyEnforcementReliability,
    policyDriftRate,
    policyConflictAccuracy,
    timestamp: Date.now()
  };
}
