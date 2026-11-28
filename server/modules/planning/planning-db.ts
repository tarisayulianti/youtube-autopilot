/**
 * @file planning-db.ts
 * @description In-memory append-only database layer for C7.6 Multi-Agent Planning & Reasoning Engine.
 */

export interface GoalNode {
  id: string;
  parentId?: string;
  type: "MISSION" | "GOAL" | "OBJECTIVE" | "PLAN" | "TASK" | "SUBTASK" | "ACTION";
  name: string;
  description: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "REPLANNING";
  priority: "LOW" | "MEDIUM" | "HIGH" | "EMERGENCY";
  ownerAgentId: string;
  deadline: string;
  confidence: number; // percentage (0-100)
  dependencies: string[]; // List of GoalNode IDs
  progress: number; // percentage (0-100)
  createdAt: string;
  updatedAt: string;
}

export interface ReasoningStep {
  stepId: string;
  chainId: string;
  mode: "DEDUCTIVE" | "INDUCTIVE" | "ABDUCTIVE" | "CAUSAL" | "COUNTERFACTUAL" | "STRATEGIC" | "EXECUTIVE";
  hypothesis: string;
  premise: string;
  logic: string;
  conclusion: string;
  confidenceScore: number; // percentage
  timestamp: string;
}

export interface ReasoningChain {
  chainId: string;
  goalId: string;
  title: string;
  steps: ReasoningStep[];
  createdAt: string;
}

export interface CausalLink {
  cause: string;
  effect: string;
  probability: number; // 0.0 to 1.0
  description: string;
}

export interface CausalGraph {
  nodes: string[];
  links: CausalLink[];
}

export interface ToolSelection {
  toolId: string;
  name: string;
  provider: "Gemini" | "Imagen" | "ElevenLabs" | "FFmpeg" | "YouTube" | "Analytics" | "Workflow" | "Memory" | "Business" | "Security";
  latencyMs: number;
  costUsd: number;
  confidence: number;
  availability: "HIGH" | "MEDIUM" | "LOW";
}

export interface VerificationReport {
  reportId: string;
  taskId: string;
  status: "PASS" | "WARNING" | "FAIL";
  confidenceScore: number;
  details: string;
  verifierAgentId: string;
  timestamp: string;
}

export interface ReflectionReport {
  reportId: string;
  taskId: string;
  expected: string;
  actual: string;
  difference: string;
  lessons: string[];
  improvements: string[];
  timestamp: string;
}

export interface CriticReport {
  reportId: string;
  planId: string;
  decisionQuality: "EXCELLENT" | "GOOD" | "AVERAGE" | "POOR";
  reasoningQuality: "EXCELLENT" | "GOOD" | "AVERAGE" | "POOR";
  planQuality: "EXCELLENT" | "GOOD" | "AVERAGE" | "POOR";
  executionQuality: "EXCELLENT" | "GOOD" | "AVERAGE" | "POOR";
  resultQuality: "EXCELLENT" | "GOOD" | "AVERAGE" | "POOR";
  score: number; // 0 to 100
  needsReplanning: boolean;
  feedback: string;
  criticAgentId: string;
  timestamp: string;
}

export interface PlannerMetrics {
  totalGoalsCreated: number;
  completedGoals: number;
  failedGoals: number;
  replannedCount: number;
  reasoningChainsCount: number;
  overallScore: number; // overall intelligence metric
}

class PlanningDatabase {
  private static instance: PlanningDatabase;

  public nodes: Map<string, GoalNode> = new Map();
  public chains: Map<string, ReasoningChain> = new Map();
  public verifications: Map<string, VerificationReport> = new Map();
  public reflections: Map<string, ReflectionReport> = new Map();
  public criticisms: Map<string, CriticReport> = new Map();
  public causalGraph: CausalGraph = { nodes: [], links: [] };
  
  public metrics: PlannerMetrics = {
    totalGoalsCreated: 0,
    completedGoals: 0,
    failedGoals: 0,
    replannedCount: 0,
    reasoningChainsCount: 0,
    overallScore: 94
  };

  private constructor() {
    this.seedBaseline();
  }

  public static getInstance(): PlanningDatabase {
    if (!PlanningDatabase.instance) {
      PlanningDatabase.instance = new PlanningDatabase();
    }
    return PlanningDatabase.instance;
  }

  private seedBaseline() {
    // 1. Mission Seed
    const missionId = "node-mission-001";
    this.nodes.set(missionId, {
      id: missionId,
      type: "MISSION",
      name: "Maximize Channel Revenue",
      description: "Increase global autonomous media channel revenue by 50% through high-relevance automation, dynamic click-through-rate improvements, and self-optimizing media delivery.",
      status: "RUNNING",
      priority: "EMERGENCY",
      ownerAgentId: "agent-ceo",
      deadline: new Date(Date.now() + 86400000 * 30).toISOString(),
      confidence: 96,
      dependencies: [],
      progress: 45,
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date().toISOString()
    });
    this.metrics.totalGoalsCreated++;

    // 2. Goal Seed
    const goalId = "node-goal-001";
    this.nodes.set(goalId, {
      id: goalId,
      parentId: missionId,
      type: "GOAL",
      name: "Improve Click-Through-Rate (CTR)",
      description: "Increase click-through performance from 3.2% to 6.5% through dynamic thumbnail contrast analysis and title SEO optimization.",
      status: "RUNNING",
      priority: "HIGH",
      ownerAgentId: "agent-strategic",
      deadline: new Date(Date.now() + 86400000 * 10).toISOString(),
      confidence: 92,
      dependencies: [],
      progress: 60,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    });
    this.metrics.totalGoalsCreated++;

    // 3. Objective Seed
    const objectiveId = "node-obj-001";
    this.nodes.set(objectiveId, {
      id: objectiveId,
      parentId: goalId,
      type: "OBJECTIVE",
      name: "Compose Multi-variant Thumbnails",
      description: "Render 3 separate thumbnail options using Imagen with varying lighting contrast profiles and overlays.",
      status: "RUNNING",
      priority: "HIGH",
      ownerAgentId: "agent-thumbnail",
      deadline: new Date(Date.now() + 86400000 * 2).toISOString(),
      confidence: 95,
      dependencies: [],
      progress: 80,
      createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
      updatedAt: new Date().toISOString()
    });
    this.metrics.totalGoalsCreated++;

    // 4. Plan Seed
    const planId = "node-plan-001";
    this.nodes.set(planId, {
      id: planId,
      parentId: objectiveId,
      type: "PLAN",
      name: "Run Thumbnail Contrast A/B Evaluation",
      description: "A/B test high-contrast overlays against standard templates on a pool of 20,000 target impressions.",
      status: "RUNNING",
      priority: "MEDIUM",
      ownerAgentId: "agent-analytics",
      deadline: new Date(Date.now() + 86400000).toISOString(),
      confidence: 88,
      dependencies: [],
      progress: 40,
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      updatedAt: new Date().toISOString()
    });
    this.metrics.totalGoalsCreated++;

    // Seed Reasoning Chain
    const chainId = "chain-001";
    this.chains.set(chainId, {
      chainId,
      goalId: goalId,
      title: "Reasoning on low channel CTR anomalies",
      createdAt: new Date().toISOString(),
      steps: [
        {
          stepId: "step-r-1",
          chainId,
          mode: "CAUSAL",
          hypothesis: "Why did average CTR fall below the 4% target threshold?",
          premise: "CTR data correlates with design contrast on thumbnails.",
          logic: "An audit showed standard thumbnails use dark gray backgrounds with small fonts.",
          conclusion: "Low visual contrast is the main cause of the drop in user click clicks.",
          confidenceScore: 94,
          timestamp: new Date().toISOString()
        }
      ]
    });
    this.metrics.reasoningChainsCount++;

    // Seed Causal Graph
    this.causalGraph = {
      nodes: [
        "Low Visual Contrast",
        "Decreased Impression Clickability",
        "CTR Drop to 2.8%",
        "Reduced Monthly RPM Revenue"
      ],
      links: [
        {
          cause: "Low Visual Contrast",
          effect: "Decreased Impression Clickability",
          probability: 0.88,
          description: "Low luminosity colors blend with default social feeds."
        },
        {
          cause: "Decreased Impression Clickability",
          effect: "CTR Drop to 2.8%",
          probability: 0.95,
          description: "Leads directly to fewer clicks per thousand views."
        },
        {
          cause: "CTR Drop to 2.8%",
          effect: "Reduced Monthly RPM Revenue",
          probability: 0.92,
          description: "Lower clicks reduce ad impression opportunities."
        }
      ]
    };
  }
}

export const planningDb = PlanningDatabase.getInstance();
