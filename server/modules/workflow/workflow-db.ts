/**
 * @file workflow-db.ts
 * @description Centralized Ledger for Enterprise Workflow Automation Platform.
 */

export interface WorkflowStep {
  stepId: string;
  name: string;
  type: "SEQUENTIAL" | "PARALLEL" | "CONDITIONAL" | "APPROVAL" | "SCHEDULED" | "RETRY" | "ROLLBACK" | "COMPENSATION" | "NESTED" | "ACTION";
  handler: string;
  config: Record<string, any>;
  nextStepIds?: string[];
  failureStepId?: string;
  timeoutSeconds?: number;
}

export interface WorkflowDefinition {
  workflowId: string;
  organizationId: string;
  workspaceId: string;
  channelId: string;
  name: string;
  description: string;
  version: number;
  triggerType: "MANUAL" | "EVENT" | "SCHEDULED" | "API" | "APPROVAL_TRIGGER";
  triggerConfig: Record<string, any>;
  steps: WorkflowStep[];
  status: "ACTIVE" | "PAUSED" | "DRAFT" | "ARCHIVED";
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowRun {
  runId: string;
  workflowId: string;
  workflowVersion: number;
  organizationId: string;
  workspaceId: string;
  channelId: string;
  status: "PENDING" | "RUNNING" | "PAUSED" | "COMPLETED" | "FAILED" | "CANCELLED" | "ROLLING_BACK" | "AWAITING_APPROVAL";
  currentStepId?: string;
  inputPayload: Record<string, any>;
  outputPayload?: Record<string, any>;
  errorDetails?: string;
  retryCount: number;
  maxRetries: number;
  startedAt: string;
  completedAt?: string;
  updatedAt: string;
}

export interface WorkflowExecution {
  executionId: string;
  runId: string;
  stepId: string;
  stepName: string;
  stepType: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "SKIPPED" | "COMPENSATED";
  inputData: Record<string, any>;
  outputData?: Record<string, any>;
  errorMessage?: string;
  startedAt: string;
  completedAt?: string;
}

export interface WorkflowHistoryRecord {
  historyId: string;
  runId: string;
  workflowId: string;
  event: "STARTED" | "STEP_COMPLETED" | "STEP_FAILED" | "PAUSED" | "RESUMED" | "CANCELLED" | "RETRIED" | "COMPLETED" | "ROLLED_BACK";
  details: string;
  timestamp: string;
}

export interface WorkflowApprovalRecord {
  approvalId: string;
  runId: string;
  stepId: string;
  workflowId: string;
  title: string;
  description: string;
  requestedByUserId: string;
  approverUserId?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  decisionComment?: string;
  requestedAt: string;
  decidedAt?: string;
}

export interface WorkflowLogRecord {
  logId: string;
  runId: string;
  workflowId: string;
  stepId?: string;
  level: "INFO" | "WARN" | "ERROR" | "DEBUG";
  message: string;
  timestamp: string;
}

export interface WorkflowTemplateRecord {
  templateId: string;
  name: string;
  category: "CONTENT_PIPELINE" | "YOUTUBE_PUBLISHING" | "AI_DISCOVERY" | "COMPLIANCE_AUDIT" | "ANALYTICS_RECON";
  description: string;
  steps: WorkflowStep[];
  isSystemTemplate: boolean;
  createdAt: string;
}

export interface WorkflowMetricRecord {
  workflowId: string;
  totalRuns: number;
  successfulRuns: number;
  failedRuns: number;
  cancelledRuns: number;
  avgDurationMs: number;
  lastRunAt?: string;
}

export interface WorkflowHealthStatus {
  overallScore: number;
  status: "HEALTHY" | "DEGRADED" | "CRITICAL";
  activeRunnersCount: number;
  queueDepth: number;
  activeWorkflowsCount: number;
  failedRunRatePct: number;
  timestamp: string;
}

class WorkflowDatabase {
  private static instance: WorkflowDatabase;

  public workflows: Map<string, WorkflowDefinition> = new Map();
  public runs: Map<string, WorkflowRun> = new Map();
  public executions: WorkflowExecution[] = [];
  public history: WorkflowHistoryRecord[] = [];
  public approvals: Map<string, WorkflowApprovalRecord> = new Map();
  public logs: WorkflowLogRecord[] = [];
  public templates: Map<string, WorkflowTemplateRecord> = new Map();
  public metrics: Map<string, WorkflowMetricRecord> = new Map();

  private constructor() {
    this.seedDefaultTemplatesAndWorkflow();
  }

  public static getInstance(): WorkflowDatabase {
    if (!WorkflowDatabase.instance) {
      WorkflowDatabase.instance = new WorkflowDatabase();
    }
    return WorkflowDatabase.instance;
  }

  private seedDefaultTemplatesAndWorkflow() {
    const defaultTemplate: WorkflowTemplateRecord = {
      templateId: "tmpl-youtube-autonomous-pipeline",
      name: "Autonomous YouTube Video Publishing Pipeline",
      category: "YOUTUBE_PUBLISHING",
      description: "End-to-end autonomous pipeline: Scripting → Audio Synthesis → Frame Rendering → CEO Approval → YouTube Upload",
      isSystemTemplate: true,
      createdAt: new Date().toISOString(),
      steps: [
        {
          stepId: "step-1-script",
          name: "Generate Script with Gemini 3.6 Flash",
          type: "ACTION",
          handler: "decisionEngine.generateScript",
          config: { model: "Gemini 3.6 Flash", maxTokens: 4000 }
        },
        {
          stepId: "step-2-voice",
          name: "Synthesize Audio with ElevenLabs Neural",
          type: "ACTION",
          handler: "renderEngine.synthesizeVoice",
          config: { voiceId: "21m00Tcm4TlvDq8ikWAM" }
        },
        {
          stepId: "step-3-approval",
          name: "Executive CEO Publishing Signoff",
          type: "APPROVAL",
          handler: "approvalEngine.requestSignoff",
          config: { timeoutHours: 24 }
        },
        {
          stepId: "step-4-publish",
          name: "Publish to YouTube API",
          type: "ACTION",
          handler: "publisherEngine.uploadVideo",
          config: { visibility: "PUBLIC" }
        }
      ]
    };
    this.templates.set(defaultTemplate.templateId, defaultTemplate);

    const defaultWorkflow: WorkflowDefinition = {
      workflowId: "wf-master-publishing-001",
      organizationId: "org-default-001",
      workspaceId: "ws-default-prod",
      channelId: "chan-master-001",
      name: "Master Autonomous Video Production & Publishing",
      description: "Primary automated workflow driving daily video generation and publishing for @GlobalTechAutomation",
      version: 1,
      triggerType: "SCHEDULED",
      triggerConfig: { cron: "0 14 * * 1-5" },
      steps: defaultTemplate.steps,
      status: "ACTIVE",
      createdById: "user-iyusyusup_a_gmail_com",
      createdAt: new Date(Date.now() - 864000000).toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.workflows.set(defaultWorkflow.workflowId, defaultWorkflow);

    // Initial Metric
    this.metrics.set(defaultWorkflow.workflowId, {
      workflowId: defaultWorkflow.workflowId,
      totalRuns: 24,
      successfulRuns: 23,
      failedRuns: 1,
      cancelledRuns: 0,
      avgDurationMs: 45200,
      lastRunAt: new Date(Date.now() - 3600000).toISOString()
    });

    // Initial Run
    const runId = "run-001";
    const sampleRun: WorkflowRun = {
      runId,
      workflowId: defaultWorkflow.workflowId,
      workflowVersion: 1,
      organizationId: "org-default-001",
      workspaceId: "ws-default-prod",
      channelId: "chan-master-001",
      status: "COMPLETED",
      inputPayload: { topic: "AI Automation Breakthroughs 2026" },
      outputPayload: { youtubeVideoId: "yt-auto-2026-991", publishedUrl: "https://youtu.be/yt-auto-2026-991" },
      retryCount: 0,
      maxRetries: 3,
      startedAt: new Date(Date.now() - 3600000).toISOString(),
      completedAt: new Date(Date.now() - 3550000).toISOString(),
      updatedAt: new Date(Date.now() - 3550000).toISOString()
    };
    this.runs.set(runId, sampleRun);

    this.history.push({
      historyId: "hist-001",
      runId,
      workflowId: defaultWorkflow.workflowId,
      event: "COMPLETED",
      details: "Workflow run completed successfully in 50.0 seconds.",
      timestamp: new Date(Date.now() - 3550000).toISOString()
    });

    this.logs.push({
      logId: "log-001",
      runId,
      workflowId: defaultWorkflow.workflowId,
      stepId: "step-4-publish",
      level: "INFO",
      message: "Video published successfully to YouTube Channel UC_AUTONOMOUS_CEO_PROD",
      timestamp: new Date(Date.now() - 3550000).toISOString()
    });
  }
}

export const workflowDb = WorkflowDatabase.getInstance();
