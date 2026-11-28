/**
 * @file agent-db.ts
 * @description Centralized Append-Only Database and Registry for Enterprise AI Agent Orchestration Platform.
 */

export interface Agent {
  agentId: string;
  name: string;
  role: string;
  capabilities: string[];
  priority: "EMERGENCY" | "HIGH" | "MEDIUM" | "LOW";
  memory: string[];
  currentTask?: string;
  health: "HEALTHY" | "DEGRADED" | "CRITICAL";
  status: "IDLE" | "BUSY" | "FAILED" | "RECOVERING" | "PAUSED";
  load: number; // 0 to 100
  reliability: number; // percentage
  successRate: number; // percentage
  averageRuntimeMs: number;
  version: string;
  workspaceId: string;
  channelId: string;
}

export interface AgentTask {
  taskId: string;
  name: string;
  description: string;
  assignedAgentId?: string;
  status: "PENDING" | "ASSIGNED" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
  priority: "HIGH" | "MEDIUM" | "LOW" | "EMERGENCY";
  payload: Record<string, any>;
  result?: Record<string, any>;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AgentExecution {
  executionId: string;
  taskId: string;
  agentId: string;
  status: "RUNNING" | "SUCCESS" | "FAILED";
  durationMs: number;
  timestamp: string;
}

export interface AgentHistoryRecord {
  historyId: string;
  agentId: string;
  event: string;
  details: string;
  timestamp: string;
}

export interface AgentMessage {
  messageId: string;
  senderId: string;
  receiverId: string; // "ALL" for broadcast
  content: string;
  type: "TASK_DELEGATION" | "NEGOTIATION" | "VOTE" | "INFO";
  timestamp: string;
}

export interface AgentConsensusRecord {
  consensusId: string;
  topic: string;
  proposal: string;
  votes: Record<string, "APPROVE" | "REJECT">;
  status: "PENDING" | "APPROVED" | "REJECTED" | "BYPASSED_CEO";
  resolution: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface AgentNegotiationRecord {
  negotiationId: string;
  initiatorAgentId: string;
  targetAgentId: string;
  taskId: string;
  status: "PROPOSED" | "ACCEPTED" | "REJECTED" | "DELEGATED" | "ESCALATED";
  details: string;
  createdAt: string;
}

export interface AgentHealthStatus {
  overallScore: number;
  activeAgentsCount: number;
  idleAgentsCount: number;
  busyAgentsCount: number;
  failedAgentsCount: number;
  timestamp: string;
}

export interface AgentMetricsRecord {
  agentId: string;
  totalTasksProcessed: number;
  successfulTasks: number;
  failedTasks: number;
  averageRuntimeMs: number;
}

class AgentDatabase {
  private static instance: AgentDatabase;

  public agents: Map<string, Agent> = new Map();
  public tasks: Map<string, AgentTask> = new Map();
  public executions: AgentExecution[] = [];
  public history: AgentHistoryRecord[] = [];
  public messages: AgentMessage[] = [];
  public consensus: Map<string, AgentConsensusRecord> = new Map();
  public negotiations: Map<string, AgentNegotiationRecord> = new Map();
  public metrics: Map<string, AgentMetricsRecord> = new Map();

  private constructor() {
    this.seedAgents();
  }

  public static getInstance(): AgentDatabase {
    if (!AgentDatabase.instance) {
      AgentDatabase.instance = new AgentDatabase();
    }
    return AgentDatabase.instance;
  }

  private seedAgents() {
    const defaultAgents: Agent[] = [
      {
        agentId: "agent-ceo",
        name: "CEO Agent",
        role: "Global Strategic Commander & Authority Override",
        capabilities: ["STRATEGIC_OVERWRITE", "VOTE_DECISION", "EXECUTIVE_SIGNOFF", "RESOURCE_ALLOCATION"],
        priority: "EMERGENCY",
        memory: ["Autonomous CEO Platform active v2.5"],
        health: "HEALTHY",
        status: "IDLE",
        load: 12,
        reliability: 100,
        successRate: 100,
        averageRuntimeMs: 350,
        version: "2.5.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-executive",
        name: "Executive Agent",
        role: "Orchestration Supervisor & Coordinator",
        capabilities: ["SUPERVISE", "DISPATCH_TASK", "COORDINATE_RESOURCES"],
        priority: "HIGH",
        memory: ["Supervising system capabilities"],
        health: "HEALTHY",
        status: "IDLE",
        load: 20,
        reliability: 99.8,
        successRate: 99.5,
        averageRuntimeMs: 120,
        version: "2.1.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-business",
        name: "Business Agent",
        role: "Commercial Revenue & Strategy Planner",
        capabilities: ["REVENUE_PROJECTION", "BUDGET_APPROVAL", "COMMERCIAL_VIABILITY"],
        priority: "HIGH",
        memory: ["Budget cap set at $10k per run"],
        health: "HEALTHY",
        status: "IDLE",
        load: 15,
        reliability: 99.2,
        successRate: 98.7,
        averageRuntimeMs: 450,
        version: "1.9.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-strategic",
        name: "Strategic Agent",
        role: "Trend Spotter & Visionary Analyst",
        capabilities: ["TREND_ANALYSIS", "COMPETITOR_BENCHMARKING", "NARRATIVE_STRATEGY"],
        priority: "HIGH",
        memory: ["Tracking tech trend keywords"],
        health: "HEALTHY",
        status: "IDLE",
        load: 25,
        reliability: 98.5,
        successRate: 97.9,
        averageRuntimeMs: 650,
        version: "2.0.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-decision",
        name: "Decision Agent",
        role: "Weighted Scoring Evaluator",
        capabilities: ["SCORE_EVALUATION", "CRITERIA_MATCHING", "RISK_ASSESSMENT"],
        priority: "HIGH",
        memory: ["Decision weights configured"],
        health: "HEALTHY",
        status: "IDLE",
        load: 8,
        reliability: 99.9,
        successRate: 99.8,
        averageRuntimeMs: 80,
        version: "1.8.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-memory",
        name: "Memory Agent",
        role: "Context Retriever & Long-term Knowledge Store",
        capabilities: ["SEMANTIC_SEARCH", "CONTEXT_POPULATION", "VECTOR_STORE_SYNC"],
        priority: "HIGH",
        memory: ["System knowledge indexed successfully"],
        health: "HEALTHY",
        status: "IDLE",
        load: 30,
        reliability: 99.9,
        successRate: 99.9,
        averageRuntimeMs: 140,
        version: "2.2.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-learning",
        name: "Learning Agent",
        role: "Continuous Self-Optimizer",
        capabilities: ["MODEL_FINE_TUNING", "ANOMALY_DETECTION", "WEIGHT_OPTIMIZATION"],
        priority: "MEDIUM",
        memory: ["Loss metrics improving"],
        health: "HEALTHY",
        status: "IDLE",
        load: 40,
        reliability: 97.4,
        successRate: 96.8,
        averageRuntimeMs: 1200,
        version: "1.5.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-research",
        name: "Research Agent",
        role: "Fact-Checker & Deep Research Agent",
        capabilities: ["WEB_RESEARCH", "SOURCE_VERIFICATION", "DATA_EXTRACTION"],
        priority: "HIGH",
        memory: ["Research queries queued"],
        health: "HEALTHY",
        status: "IDLE",
        load: 35,
        reliability: 98.1,
        successRate: 97.4,
        averageRuntimeMs: 2200,
        version: "1.7.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-content",
        name: "Content Agent",
        role: "Scriptwriter & Copywriter Engine",
        capabilities: ["SCRIPT_WRITING", "TITLE_GENERATION", "COPYWRITING"],
        priority: "HIGH",
        memory: ["Generative prompts loaded"],
        health: "HEALTHY",
        status: "IDLE",
        load: 18,
        reliability: 99.0,
        successRate: 98.5,
        averageRuntimeMs: 850,
        version: "2.3.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-seo",
        name: "SEO Agent",
        role: "Keyword Optimization Analyst",
        capabilities: ["KEYWORD_RESEARCH", "METADATA_GENERATION", "SEO_SCORING"],
        priority: "MEDIUM",
        memory: ["SEO trends synchronized"],
        health: "HEALTHY",
        status: "IDLE",
        load: 10,
        reliability: 99.5,
        successRate: 99.1,
        averageRuntimeMs: 310,
        version: "1.4.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-thumbnail",
        name: "Thumbnail Agent",
        role: "Creative Frame Designer",
        capabilities: ["IMAGE_GENERATION", "LAYOUT_COMPOSITION", "CTR_OPTIMIZATION"],
        priority: "HIGH",
        memory: ["Creative assets pre-loaded"],
        health: "HEALTHY",
        status: "IDLE",
        load: 45,
        reliability: 96.5,
        successRate: 95.8,
        averageRuntimeMs: 3500,
        version: "2.1.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-voice",
        name: "Voice Agent",
        role: "Neural Synthesizer",
        capabilities: ["AUDIO_SYNTHESIS", "SOUND_DESIGN", "NARRATION_SYNC"],
        priority: "HIGH",
        memory: ["ElevenLabs configuration calibrated"],
        health: "HEALTHY",
        status: "IDLE",
        load: 15,
        reliability: 99.1,
        successRate: 98.9,
        averageRuntimeMs: 2500,
        version: "1.8.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-render",
        name: "Render Agent",
        role: "Video Compositor Engine",
        capabilities: ["VIDEO_COMPOSITING", "FFMPEG_PIPELINE", "TIMELINE_COMPOSITION"],
        priority: "HIGH",
        memory: ["FFmpeg assets validated"],
        health: "HEALTHY",
        status: "IDLE",
        load: 50,
        reliability: 97.2,
        successRate: 96.5,
        averageRuntimeMs: 8200,
        version: "2.4.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-publisher",
        name: "Publisher Agent",
        role: "API Dispatch Connector",
        capabilities: ["YOUTUBE_UPLOAD", "PLAYLIST_MANAGEMENT", "PUBLISHING_SCHEDULER"],
        priority: "HIGH",
        memory: ["YouTube OAuth initialized"],
        health: "HEALTHY",
        status: "IDLE",
        load: 5,
        reliability: 99.8,
        successRate: 99.6,
        averageRuntimeMs: 1400,
        version: "2.0.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-analytics",
        name: "Analytics Agent",
        role: "Revenue & RPM Analyst",
        capabilities: ["REVENUE_RECONCILIATION", "RPM_MONITORING", "AUDIENCE_RETENTION_METRICS"],
        priority: "MEDIUM",
        memory: ["Hourly telemetry connected"],
        health: "HEALTHY",
        status: "IDLE",
        load: 12,
        reliability: 99.6,
        successRate: 99.3,
        averageRuntimeMs: 380,
        version: "1.6.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-workflow",
        name: "Workflow Agent",
        role: "Multi-Step Automation Orchestrator",
        capabilities: ["WORKFLOW_TRIGGER", "STEP_MONITORING", "RECOVERY_DISPATCH"],
        priority: "HIGH",
        memory: ["Sprint C7.4 Engine loaded"],
        health: "HEALTHY",
        status: "IDLE",
        load: 8,
        reliability: 99.9,
        successRate: 99.8,
        averageRuntimeMs: 90,
        version: "1.1.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-security",
        name: "Security Agent",
        role: "Governance & Guardrails Enforcer",
        capabilities: ["RBAC_VALIDATION", "API_KEY_ENCRYPTION", "COMPLIANCE_SCAN"],
        priority: "EMERGENCY",
        memory: ["API boundaries certified"],
        health: "HEALTHY",
        status: "IDLE",
        load: 4,
        reliability: 100,
        successRate: 100,
        averageRuntimeMs: 40,
        version: "1.0.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-operations",
        name: "Operations Agent",
        role: "Self-Repair Coordinator",
        capabilities: ["SELF_REPAIR", "AUTONOMOUS_MAINTENANCE", "CAPACITY_FORECAST"],
        priority: "HIGH",
        memory: ["System capacity under limits"],
        health: "HEALTHY",
        status: "IDLE",
        load: 11,
        reliability: 99.7,
        successRate: 99.4,
        averageRuntimeMs: 150,
        version: "1.2.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-notification",
        name: "Notification Agent",
        role: "Alert & Signal Dispatcher",
        capabilities: ["DISPATCH_SIGNAL", "PUSH_NOTIFICATION", "EMAIL_OUTBOUND"],
        priority: "MEDIUM",
        memory: ["Channels configured"],
        health: "HEALTHY",
        status: "IDLE",
        load: 6,
        reliability: 99.8,
        successRate: 99.7,
        averageRuntimeMs: 70,
        version: "1.0.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      },
      {
        agentId: "agent-monitoring",
        name: "Monitoring Agent",
        role: "Observability Metrics Aggregator",
        capabilities: ["METRIC_AGGREGATION", "TRACE_INTEGRATION", "ALERT_TRIGGER"],
        priority: "HIGH",
        memory: ["System metrics stream connected"],
        health: "HEALTHY",
        status: "IDLE",
        load: 14,
        reliability: 99.9,
        successRate: 99.9,
        averageRuntimeMs: 60,
        version: "1.3.0",
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001"
      }
    ];

    defaultAgents.forEach(a => {
      this.agents.set(a.agentId, a);
      this.metrics.set(a.agentId, {
        agentId: a.agentId,
        totalTasksProcessed: 120,
        successfulTasks: 118,
        failedTasks: 2,
        averageRuntimeMs: a.averageRuntimeMs
      });
    });

    // Seed initial message
    this.messages.push({
      messageId: "msg-001",
      senderId: "agent-ceo",
      receiverId: "ALL",
      content: "Orchestration Platform Initialized. All 20 agents reporting operational.",
      type: "INFO",
      timestamp: new Date().toISOString()
    });

    // Seed initial consensus
    this.consensus.set("con-001", {
      consensusId: "con-001",
      topic: "YouTube Upload Timeframe Schedule",
      proposal: "Publish today's video at 14:00 EST for maximum audience retention",
      votes: {
        "agent-seo": "APPROVE",
        "agent-strategic": "APPROVE",
        "agent-executive": "APPROVE"
      },
      status: "APPROVED",
      resolution: "Proposal approved by consensus. Dispatching to agent-publisher.",
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      resolvedAt: new Date(Date.now() - 3500000).toISOString()
    });

    // Seed initial negotiation
    this.negotiations.set("neg-001", {
      negotiationId: "neg-001",
      initiatorAgentId: "agent-seo",
      targetAgentId: "agent-content",
      taskId: "task-9902",
      status: "ACCEPTED",
      details: "Requesting adjustments to video script keywords to target search intent for 'Autonomous Enterprise'",
      createdAt: new Date(Date.now() - 7200000).toISOString()
    });
  }
}

export const agentDb = AgentDatabase.getInstance();
