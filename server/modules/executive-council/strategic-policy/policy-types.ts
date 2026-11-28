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
  policyAccuracy: number; // 0-100
  policyEnforcementReliability: number; // 0-100
  policyDriftRate: number; // 0-100
  policyConflictAccuracy: number; // 0-100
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
