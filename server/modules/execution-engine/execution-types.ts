export type ExecutionStatus = 'pending' | 'approved' | 'executing' | 'completed' | 'failed' | 'rejected';

export type ActionType = 
  | 'title_update'
  | 'thumbnail_update'
  | 'seo_update'
  | 'tag_update'
  | 'description_update'
  | 'schedule_update'
  | 'community_post'
  | 'ab_test'
  | 'content_plan'
  | 'growth_experiment';

export interface ExecutionAction {
  id: string;
  source: string; // e.g. 'Learning Brain', 'Knowledge Graph', etc.
  actionType: ActionType;
  reason: string;
  confidence: number; // 0-100
  risk: number;       // 0-100
  expectedLift: number; // e.g., predicted percentage CTR/view lift, like 12.5
  status: ExecutionStatus;
  createdAt: string;
  payload: Record<string, any>;
  
  // Audits and approval trail
  approvedBy?: string;
  approvedAt?: string;
  executedAt?: string;
  completedAt?: string;
  resultNotes?: string;
  errorMessage?: string;
  actualLift?: number; // actual recorded lift (once completed and reviewed)
}

export interface ExecutionRun {
  runId: string;
  actionId: string;
  startedAt: string;
  endedAt: string;
  status: 'completed' | 'failed';
  feedbackNotes: string;
}

export interface ExecutionMetrics {
  // K4 — null = belum ada data untuk menghitung metrik ini (mis. belum ada
  // action yang diproses). DULU: default karangan 95/88/92/14.6/14.9.
  successRate: number | null;        // Completed / Run count (percent)
  approvalRate: number | null;       // Approved / (Approved + Rejected) (percent)
  executionAccuracy: number | null;  // 0-100 scale showing target error vs expected
  avgPredictedLift: number | null;
  avgActualLift: number | null;
  executionReliabilityScore: number | null; // 0-100
  autopilotConfidenceScore: number | null;  // 0-100
  totalPending: number;
  totalApproved: number;
  totalExecuting: number;
  totalCompleted: number;
  totalRejected: number;
  totalFailed: number;
  lastUpdated: string;
}

export interface ExecutionApprovalDecision {
  actionId: string;
  decision: 'approved' | 'rejected';
  approver: string;
  notes?: string;
  timestamp: string;
}

export interface ExecutionEngineDB {
  execution_actions: ExecutionAction[];
  execution_queue: string[]; // List of Action IDs currently queued for processing
  execution_runs: ExecutionRun[];
  execution_metrics: ExecutionMetrics | null;
  execution_approvals: ExecutionApprovalDecision[];
}
