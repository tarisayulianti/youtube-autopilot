/**
 * @file execution-db.ts
 * @description In-memory data store for C7.8 Autonomous Execution Intelligence Layer.
 */

export type ExecutionState =
  | "NEW"
  | "READY"
  | "QUEUED"
  | "ALLOCATING"
  | "SCHEDULING"
  | "DISPATCHING"
  | "RUNNING"
  | "WAITING"
  | "BLOCKED"
  | "RECOVERING"
  | "RETRYING"
  | "REPLANNING"
  | "VERIFYING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED";

export type DispatchStrategy =
  | "Weighted"
  | "Priority"
  | "Round Robin"
  | "Least Loaded"
  | "Capability Match"
  | "Cost Optimized"
  | "Latency Optimized"
  | "Emergency Override"
  | "CEO Override";

export interface ExecutionEvent {
  id: string;
  sessionId: string;
  timestamp: string;
  state: ExecutionState;
  message: string;
}

export interface ExecutionSession {
  id: string;
  goalId: string;
  planId: string;
  workflowId: string;
  assignedAgentId: string;
  state: ExecutionState;
  dispatchStrategy: DispatchStrategy;
  estimatedRuntimeMs: number;
  elapsedRuntimeMs: number;
  estimatedCostUsd: number;
  estimatedConfidencePercent: number;
  eta: string;
  cpuCostPercent: number;
  memoryCostMb: number;
  aiTokenCost: number;
  retryCount: number;
  recoveryCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ExecutionMetrics {
  executionScore: number; // 0 to 100
  executionConfidence: number; // 0 to 100
  executionHealth: number; // 0 to 100
  queueSize: number;
  runningJobs: number;
  completedJobs: number;
  failedJobs: number;
  retryCount: number;
  recoveryCount: number;
  averageRuntimeMs: number;
  averageQueueTimeMs: number;
  cpuCostPercent: number;
  memoryCostMb: number;
  aiTokenCost: number;
}

class ExecutionDatabase {
  private static instance: ExecutionDatabase;

  public sessions: Map<string, ExecutionSession> = new Map();
  public events: ExecutionEvent[] = [];
  public queue: string[] = []; // List of sessionIds in queue

  public metrics: ExecutionMetrics = {
    executionScore: 94.5,
    executionConfidence: 91.0,
    executionHealth: 96.0,
    queueSize: 0,
    runningJobs: 0,
    completedJobs: 0,
    failedJobs: 0,
    retryCount: 0,
    recoveryCount: 0,
    averageRuntimeMs: 4200,
    averageQueueTimeMs: 850,
    cpuCostPercent: 12.4,
    memoryCostMb: 142.0,
    aiTokenCost: 15400,
  };

  private constructor() {
    this.seedDatabase();
  }

  public static getInstance(): ExecutionDatabase {
    if (!ExecutionDatabase.instance) {
      ExecutionDatabase.instance = new ExecutionDatabase();
    }
    return ExecutionDatabase.instance;
  }

  private seedDatabase() {
    // Seed initial Execution Sessions
    const sess1: ExecutionSession = {
      id: "exec-sess-001",
      goalId: "cand-g-opp-0",
      planId: "plan-opt-12",
      workflowId: "wf-shorts-gen",
      assignedAgentId: "agent-video-composer",
      state: "COMPLETED",
      dispatchStrategy: "Capability Match",
      estimatedRuntimeMs: 6000,
      elapsedRuntimeMs: 5850,
      estimatedCostUsd: 0.12,
      estimatedConfidencePercent: 94,
      eta: new Date(Date.now() - 30000).toISOString(),
      cpuCostPercent: 18.5,
      memoryCostMb: 210,
      aiTokenCost: 4500,
      retryCount: 0,
      recoveryCount: 0,
      createdAt: new Date(Date.now() - 120000).toISOString(),
      updatedAt: new Date(Date.now() - 30000).toISOString(),
    };

    const sess2: ExecutionSession = {
      id: "exec-sess-002",
      goalId: "cand-g-thr-0",
      planId: "plan-mitigate-3",
      workflowId: "wf-thumbnail-recolor",
      assignedAgentId: "agent-creative-director",
      state: "RUNNING",
      dispatchStrategy: "Priority",
      estimatedRuntimeMs: 8000,
      elapsedRuntimeMs: 3400,
      estimatedCostUsd: 0.08,
      estimatedConfidencePercent: 88,
      eta: new Date(Date.now() + 4600).toISOString(),
      cpuCostPercent: 24.2,
      memoryCostMb: 185,
      aiTokenCost: 3200,
      retryCount: 1,
      recoveryCount: 0,
      createdAt: new Date(Date.now() - 15000).toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.sessions.set(sess1.id, sess1);
    this.sessions.set(sess2.id, sess2);

    this.events.push(
      {
        id: "evt-1",
        sessionId: "exec-sess-001",
        timestamp: new Date(Date.now() - 120000).toISOString(),
        state: "NEW",
        message: "Created execution session for Goal Acquisition Strategy.",
      },
      {
        id: "evt-2",
        sessionId: "exec-sess-001",
        timestamp: new Date(Date.now() - 110000).toISOString(),
        state: "QUEUED",
        message: "Job appended to FIFO Strategy Queue.",
      },
      {
        id: "evt-3",
        sessionId: "exec-sess-001",
        timestamp: new Date(Date.now() - 90000).toISOString(),
        state: "DISPATCHING",
        message: "Dispatched job via Capability Matching engine to agent-video-composer.",
      },
      {
        id: "evt-4",
        sessionId: "exec-sess-001",
        timestamp: new Date(Date.now() - 30000).toISOString(),
        state: "COMPLETED",
        message: "Successfully generated marketing campaign items.",
      },
      {
        id: "evt-5",
        sessionId: "exec-sess-002",
        timestamp: new Date(Date.now() - 15000).toISOString(),
        state: "NEW",
        message: "Created mitigation execution session.",
      },
      {
        id: "evt-6",
        sessionId: "exec-sess-002",
        timestamp: new Date(Date.now() - 10000).toISOString(),
        state: "QUEUED",
        message: "Assigned high priority thread in operational scheduler.",
      },
      {
        id: "evt-7",
        sessionId: "exec-sess-002",
        timestamp: new Date(Date.now() - 5000).toISOString(),
        state: "RETRYING",
        message: "Encountered minor connection issue; retrying intelligently with exponential backoff.",
      }
    );

    this.metrics.completedJobs++;
    this.metrics.runningJobs++;
    this.metrics.retryCount++;
  }
}

export const execDb = ExecutionDatabase.getInstance();
