/**
 * @file evolution-db.ts
 * @description In-memory database storing evolution cycles, candidates, mutations, scores, history, and metrics.
 */

export type EvolutionTarget =
  | "Decision Models"
  | "Planning Strategies"
  | "Execution Strategies"
  | "Optimization Rules"
  | "Research Rules"
  | "Experiment Rules"
  | "Business Rules"
  | "Publishing Rules"
  | "Scheduling Rules"
  | "Knowledge Graph Relationships";

export type MutationType =
  | "Parameter Mutation"
  | "Strategy Mutation"
  | "Workflow Mutation"
  | "Scheduling Mutation"
  | "Priority Mutation"
  | "Knowledge Mutation"
  | "Execution Mutation"
  | "Optimization Mutation";

export interface EvolutionCandidate {
  id: string;
  target: EvolutionTarget;
  mutationType: MutationType;
  title: string;
  description: string;
  originalConfig: Record<string, any>;
  mutatedConfig: Record<string, any>;
  status: "BACKLOG" | "PROPOSED" | "RUNNING" | "COMPLETED" | "DEPLOYED" | "ARCHIVED";
  confidenceScore: number; // 0-100
  createdAt: string;
}

export interface EvolutionSimulation {
  id: string;
  candidateId: string;
  expectedKPI: number; // Percentage improvement (e.g., +15%)
  expectedRevenue: number; // Expected lift in USD
  expectedCost: number; // Extra simulation cost
  expectedRisk: number; // Risk percentage (0-100)
  expectedConfidence: number; // confidence score (0-100)
  simulatedAt: string;
}

export interface EvolutionHistoryRecord {
  id: string;
  action: "GENERATE" | "MUTATE" | "SIMULATE" | "DEPLOY" | "ROLLBACK" | "ARCHIVE";
  candidateId?: string;
  description: string;
  timestamp: string;
}

export interface EvolutionMetrics {
  totalCycles: number;
  totalCandidates: number;
  activeMutations: number;
  averageKPIImprovement: number;
  deployedCount: number;
  rollbackCount: number;
}

class EvolutionDatabase {
  private static instance: EvolutionDatabase;

  public candidates: Map<string, EvolutionCandidate> = new Map();
  public simulations: Map<string, EvolutionSimulation> = new Map();
  public history: EvolutionHistoryRecord[] = [];
  public rollbackLog: { candidateId: string; revertedAt: string; config: Record<string, any> }[] = [];

  public metrics: EvolutionMetrics = {
    totalCycles: 12,
    totalCandidates: 0,
    activeMutations: 0,
    averageKPIImprovement: 0,
    deployedCount: 0,
    rollbackCount: 0,
  };

  private constructor() {
    this.seedEvolution();
  }

  public static getInstance(): EvolutionDatabase {
    if (!EvolutionDatabase.instance) {
      EvolutionDatabase.instance = new EvolutionDatabase();
    }
    return EvolutionDatabase.instance;
  }

  private seedEvolution() {
    const seedCandidates: EvolutionCandidate[] = [
      {
        id: "evo-cand-001",
        target: "Decision Models",
        mutationType: "Parameter Mutation",
        title: "Aggressive High-Yield Content Selection Alpha",
        description: "Increases content payout score priority from 0.4 to 0.75 for fast ROI.",
        originalConfig: { payoutPriority: 0.4, minRoi: 1.1 },
        mutatedConfig: { payoutPriority: 0.75, minRoi: 1.3 },
        status: "DEPLOYED",
        confidenceScore: 88,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: "evo-cand-002",
        target: "Research Rules",
        mutationType: "Priority Mutation",
        title: "SEO Trend-Biased Crawler Adaptation",
        description: "Boosts search priority weighting of keyword matrices based on volume acceleration indicators.",
        originalConfig: { keywordWeight: 0.5, crawlFrequencyMin: 15 },
        mutatedConfig: { keywordWeight: 0.85, crawlFrequencyMin: 5 },
        status: "PROPOSED",
        confidenceScore: 72,
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
    ];

    seedCandidates.forEach((cand) => {
      this.candidates.set(cand.id, cand);
    });

    const seedSimulations: EvolutionSimulation[] = [
      {
        id: "evo-sim-001",
        candidateId: "evo-cand-001",
        expectedKPI: 14.5,
        expectedRevenue: 1250,
        expectedCost: 150,
        expectedRisk: 12,
        expectedConfidence: 85,
        simulatedAt: new Date(Date.now() - 86300000).toISOString(),
      },
    ];

    seedSimulations.forEach((sim) => {
      this.simulations.set(sim.id, sim);
    });

    this.history = [
      {
        id: "hist-evo-001",
        action: "GENERATE",
        candidateId: "evo-cand-001",
        description: "Proposed mutation for Aggressive High-Yield Content Selection Alpha.",
        timestamp: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: "hist-evo-002",
        action: "DEPLOY",
        candidateId: "evo-cand-001",
        description: "Successfully deployed parameter mutation to active Decision Models config.",
        timestamp: new Date(Date.now() - 86000000).toISOString(),
      },
    ];

    this.recalculateMetrics();
  }

  public recalculateMetrics() {
    const list = Array.from(this.candidates.values());
    const sims = Array.from(this.simulations.values());

    const total = list.length;
    const active = list.filter((c) => c.status === "RUNNING").length;
    const deployed = list.filter((c) => c.status === "DEPLOYED").length;
    const rollbacks = this.rollbackLog.length;

    const avgKPI = sims.length > 0 ? Number((sims.reduce((acc, s) => acc + s.expectedKPI, 0) / sims.length).toFixed(1)) : 0;

    this.metrics = {
      totalCycles: 12 + deployed,
      totalCandidates: total,
      activeMutations: active,
      averageKPIImprovement: avgKPI,
      deployedCount: deployed,
      rollbackCount: rollbacks,
    };
  }
}

export const evolutionDb = EvolutionDatabase.getInstance();
