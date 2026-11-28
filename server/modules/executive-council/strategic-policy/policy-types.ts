export interface StrategicPolicy {
  id: string;
  doctrineId: string;
  title: string;
  category: string;
  description: string;
  rules: {
    parameter: string;
    operator: "GT" | "LT" | "EQ" | "NEQ" | "CONTAINS";
    value: string | number;
    action: "REJECT" | "WARN" | "ALLOW";
  }[];
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  status: "ACTIVE" | "WARNING" | "DRIFTED" | "RETIRED";
  driftScore: number; // 0-100 score calculating alignment decay
  createdAt: number;
  updatedAt: number;
}

export interface PolicyConflict {
  id: string;
  policyAId: string;
  policyBId: string;
  description: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  resolved: boolean;
  resolutionRecommendation: string;
  timestamp: number;
}

export interface PolicyViolation {
  id: string;
  policyId: string;
  policyTitle: string;
  targetId: string; // ID of proposal, action or roadmap violating this policy
  targetType: "PROPOSAL" | "ACTION" | "ROADMAP";
  description: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  enforcedAction: "BLOCKED" | "WARNED" | "LOGGED";
  timestamp: number;
}

export interface PolicyEnforcement {
  id: string;
  policyId: string;
  targetId: string;
  targetType: "PROPOSAL" | "ACTION" | "ROADMAP";
  status: "SUCCESS" | "BLOCKED" | "WARNED";
  logMessage: string;
  timestamp: number;
}

export interface PolicyHistory {
  id: string;
  policyId: string;
  action: "COMPILED" | "UPDATED" | "DRIFTED" | "RETIRED" | "ENFORCED";
  details: string;
  timestamp: number;
}

export interface PolicyScore {
  id: string;
  // K4 — null = "belum ada data yang benar-benar mengukur skor ini".
  // Daftar policy kosong -> semua null (dulu: 95/96/0/100 karangan).
  // enforcement/conflict juga null bila belum ada violation/konflik;
  // drift null bila tidak ada policy ACTIVE/WARNING.
  policyAccuracy: number | null; // 0-100
  policyEnforcementReliability: number | null; // 0-100
  policyDriftRate: number | null; // 0-100
  policyConflictAccuracy: number | null; // 0-100
  timestamp: number;
}

export interface StrategicPolicyDB {
  strategic_policies: StrategicPolicy[];
  policy_conflicts: PolicyConflict[];
  policy_violations: PolicyViolation[];
  policy_enforcements: PolicyEnforcement[];
  policy_scores: PolicyScore[];
  policy_history: PolicyHistory[];
  lastWatchdogRun: number | null;
}
