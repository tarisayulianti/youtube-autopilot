export type CouncilDelegateId =
  | 'learning_brain'
  | 'knowledge_graph'
  | 'channel_twin'
  | 'counterfactual_simulator'
  | 'reality_validation'
  | 'causal_intelligence'
  | 'autonomous_planner'
  | 'ceo_readiness'
  | 'certification_engine'
  | 'execution_engine';

export interface CouncilVote {
  delegateId: CouncilDelegateId;
  delegateName: string;
  recommendation: 'APPROVE' | 'REJECT' | 'HOLD';
  confidence: number | null; // 0-100, null bila tanpa penilaian nyata
  risk: number | null; // 0-100
  expectedGain: number | null; // 0-100
  reasoningSummary: string;
  timestamp: string;
}

export type ConflictType =
  | 'Prediction Conflict' // e.g. Brain high vs Reality low
  | 'Reasoning Conflict'    // e.g. Twin approve vs Causal reject
  | 'Operational Conflict';  // e.g. Planner priority vs Execution risk

export interface StrategicConflict {
  id: string;
  conflictType: ConflictType;
  delegateA: CouncilDelegateId;
  delegateB: CouncilDelegateId;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  resolved: boolean;
  resolutionAction?: string;
  timestamp: string;
}

export interface ExecutiveDecision {
  id: string;
  title: string;
  description: string;
  votes: CouncilVote[];
  consensusScore: number | null; // 0-100, null bila tanpa confidence terukur
  conflictScore: number; // 0-100
  agreementIndex: number; // 0-100
  minorityOpinionIndex: number; // 0-100
  riskConcentrationIndex: number; // 0-100
  finalDecision: 'APPROVED' | 'REJECTED' | 'HELD_FOR_REVIEW';
  executed: boolean;
  executedAt?: string;
  outcomeStatus?: 'SUCCESS' | 'FAILURE' | 'PENDING';
  doctrineAlignmentScore?: number;
  constitutionAligned?: boolean;
  doctrineJustification?: string;
  policyAlignmentScore?: number;
  policyViolationCount?: number;
  policyRiskLevel?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  timestamp: string;
}

export interface ExecutiveScore {
  id: string;
  // K4 — skor boleh null: null = "belum ada data yang benar-benar
  // mengukur skor ini" (bukan 0, bukan angka default karangan).
  // DB kosong / tanpa votes / tanpa konflik / tanpa outcome ->
  // null, bukan 100 / 95.8 / 98.5 / 95.0.
  overallCeoScore: number | null; // 0-100
  executiveConfidence: number | null; // 0-150 -> bounded to 100
  executiveReliability: number | null; // 0-100
  executiveStability: number | null; // 0-100
  executiveDrift: number | null; // 0-100
  conflictResolutionRate: number | null; // 0-100
  decisionAccuracy: number | null; // 0-100
  governanceScore: number | null; // 0-100
  timestamp: string;
}

export interface ExecutiveOutcome {
  id: string;
  decisionId: string;
  outcomeMetric: string;
  projectedValue: number;
  actualValue: number;
  variancePct: number;
  capturedAt: string;
}

export interface GovernanceAlert {
  id: string;
  title: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
  remediationAction: string;
  resolved: boolean;
  detectedAt: string;
}

export interface ExecutiveAuditLog {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  operator: string;
}

export interface ExecutiveCouncilDB {
  executive_decisions: ExecutiveDecision[];
  executive_votes: CouncilVote[];
  executive_conflicts: StrategicConflict[];
  executive_outcomes: ExecutiveOutcome[];
  executive_score_history: ExecutiveScore[];
  executive_audit_logs: ExecutiveAuditLog[];
  governance_alerts: GovernanceAlert[];
  lastWatchdogRun: string | null;
}
