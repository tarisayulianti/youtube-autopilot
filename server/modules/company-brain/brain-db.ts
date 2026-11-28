/**
 * @file brain-db.ts
 * @description In-memory storage for the Unified Company Brain, housing global contexts, reasoning chains, and telemetry signals.
 */

export interface GlobalCompanyContext {
  currentGoal: string;
  currentMission: string;
  currentStrategy: string;
  currentRisks: string[];
  currentBusinessStatus: string;
  currentResearch: string;
  currentExperiments: string;
  currentEvolution: string;
  currentExecution: string;
}

export interface ReasoningChainNode {
  id: string;
  thought: string;
  confidence: number | null; // 0-100, null bila tanpa penilaian nyata
  timestamp: string;
}

export interface UnifiedMemoryNode {
  id: string;
  type: "STRATEGY" | "EPISODIC" | "SEMANTIC" | "PROCEDURAL";
  title: string;
  content: string;
  timestamp: string;
}

class CompanyBrainDatabase {
  private static instance: CompanyBrainDatabase;

  public globalContext: GlobalCompanyContext = {
    currentGoal: "Accelerate high-impact tech education output and scale subscription ARR to $50k.",
    currentMission: "Democratize state-of-the-art software systems design guidelines globally.",
    currentStrategy: "Utilize autonomous planning, continuous content generation, research engines, and automatic evolution algorithms.",
    currentRisks: [
      "Varying platform search rankings due to algorithm adjustments.",
      "High competition within core technical domains.",
    ],
    currentBusinessStatus: "Operational. Net income margin currently +24.5%. High audience retention.",
    currentResearch: "Analyzing YouTube algorithm shifting metrics regarding watch-duration bias.",
    currentExperiments: "Running multi-variant thumbnail clickability trial with Delta Lift.",
    currentEvolution: "Evolving Decision Models with parameter relaxes for fast consensus loops.",
    currentExecution: "Publishing scheduled system architecture videos and pre-rendering templates.",
  };

  public reasoningChain: ReasoningChainNode[] = [];
  public unifiedMemory: UnifiedMemoryNode[] = [];
  public logs: { type: "INFO" | "WARNING" | "CRITICAL"; msg: string; time: string }[] = [];

  private constructor() {
    this.seedBrain();
  }

  public static getInstance(): CompanyBrainDatabase {
    if (!CompanyBrainDatabase.instance) {
      CompanyBrainDatabase.instance = new CompanyBrainDatabase();
    }
    return CompanyBrainDatabase.instance;
  }

  private seedBrain() {
    this.reasoningChain = [
      {
        id: "rc-001",
        thought: "Analyzing performance history reveals YouTube SEO CTR has dropped by 0.4%. Checking research recommendations...",
        confidence: 94,
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: "rc-002",
        thought: "Research engine suggests Watch Duration bias is rising. Formulating hypothesis to expand video introduction length...",
        confidence: 88,
        timestamp: new Date(Date.now() - 3000000).toISOString(),
      },
      {
        id: "rc-003",
        thought: "Triggering a multi-variant trial 'Intro Optimization' in Experimentation engine.",
        confidence: 91,
        timestamp: new Date(Date.now() - 2400000).toISOString(),
      },
      {
        id: "rc-004",
        thought: "Experiment completed. p-value = 0.03 (< 0.05). Confirming positive Delta Lift of +18.2%. Auto-promoting to strategy.",
        confidence: 97,
        timestamp: new Date(Date.now() - 1200000).toISOString(),
      },
      {
        id: "rc-005",
        thought: "Evolution engine successfully deployed updated Decision Model parameters to lock in high-yield video rendering workflows.",
        confidence: 95,
        timestamp: new Date(Date.now() - 300000).toISOString(),
      },
    ];

    this.unifiedMemory = [
      {
        id: "mem-001",
        type: "STRATEGY",
        title: "Intro Length Extension Rule",
        content: "Expand system design video intros to exactly 45 seconds to secure high algorithmic engagement weights.",
        timestamp: new Date(Date.now() - 1200000).toISOString(),
      },
      {
        id: "mem-002",
        type: "SEMANTIC",
        title: "YouTube Watch-duration Bias Key Insights",
        content: "Retention in the first 60 seconds is correlated with overall impressions velocity.",
        timestamp: new Date(Date.now() - 86400000).toISOString(),
      },
    ];

    this.logs = [
      {
        type: "INFO",
        msg: "Unified Context loaded. All 11 structural nodes fully connected.",
        time: new Date().toISOString(),
      },
    ];
  }
}

export const brainDb = CompanyBrainDatabase.getInstance();
