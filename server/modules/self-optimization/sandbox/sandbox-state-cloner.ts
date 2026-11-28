export interface ClonedPlannerState {
  weights: Record<string, number>;
  volatility: number;
  oscillationFrequency: number;
  cooldownElapsedHours: Record<string, number>;
}

export interface ClonedCouncilState {
  assemblySessionId: string;
  activeDelegates: string[];
  totalAgendaItems: number;
  legislativeCount: number;
}

export interface ClonedPortfolioState {
  reallocationIntervalDays: number;
  diversificationWeights: Record<string, number>;
  tailRiskMitigationActive: boolean;
  yieldSpreadDriftPct: number;
}

export interface ClonedRevenueState {
  experimentRunsPerWeek: number;
  programmaticPlacementPriorityPct: number;
  dynamicSplitThresholdMinPct: number;
  dynamicSplitThresholdMaxPct: number;
}

export interface ClonedExperimentState {
  transitionDecayIntervalHours: number;
  sampleLatencyReductionPct: number;
  cohortSignificanceThreshold: number;
}

export interface ClonedMemoryState {
  unstructuredNodesCount: number;
  similarityFormattingEnforced: boolean;
  semanticRetrievalDuplicationPct: number;
  similarityTraversalLatencyMs: number;
}

export interface SandboxClonedState {
  timestamp: string;
  planner: ClonedPlannerState;
  council: ClonedCouncilState;
  portfolio: ClonedPortfolioState;
  revenue: ClonedRevenueState;
  experiment: ClonedExperimentState;
  memory: ClonedMemoryState;
}

// Baseline Production-Level Real-Only Reference Objects
const MASTER_PRODUCTION_PLANNER: ClonedPlannerState = {
  weights: { 'opt-planner-weight-01': 0.72, 'opt-priority-score-02': 0.85 },
  volatility: 0.18,
  oscillationFrequency: 1,
  cooldownElapsedHours: { 'opt-planner-weight-01': 50, 'opt-priority-score-02': 18 }
};

const MASTER_PRODUCTION_COUNCIL: ClonedCouncilState = {
  assemblySessionId: 'SESSION-2026-M06-M7',
  activeDelegates: ['SEAT-CEO-ADV', 'SEAT-REV-DIR', 'SEAT-DB-ARCH', 'SEAT-COMP-OFF'],
  totalAgendaItems: 4,
  legislativeCount: 3
};

const MASTER_PRODUCTION_PORTFOLIO: ClonedPortfolioState = {
  reallocationIntervalDays: 10,
  diversificationWeights: { sponsorshipBaseline: 0.65, programmaticResidual: 0.35 },
  tailRiskMitigationActive: false,
  yieldSpreadDriftPct: 14
};

const MASTER_PRODUCTION_REVENUE: ClonedRevenueState = {
  experimentRunsPerWeek: 3,
  programmaticPlacementPriorityPct: 40,
  dynamicSplitThresholdMinPct: 40,
  dynamicSplitThresholdMaxPct: 40
};

const MASTER_PRODUCTION_EXPERIMENT: ClonedExperimentState = {
  transitionDecayIntervalHours: 72,
  sampleLatencyReductionPct: 0,
  cohortSignificanceThreshold: 0.05
};

const MASTER_PRODUCTION_MEMORY: ClonedMemoryState = {
  unstructuredNodesCount: 148,
  similarityFormattingEnforced: false,
  semanticRetrievalDuplicationPct: 18.5,
  similarityTraversalLatencyMs: 450
};

/**
 * Creates an isolated deep clone of the production system state parameters.
 * Implements absolute isolation - never mutates source production objects.
 */
export function cloneProductionSystemState(): SandboxClonedState {
  return {
    timestamp: new Date().toISOString(),
    planner: JSON.parse(JSON.stringify(MASTER_PRODUCTION_PLANNER)),
    council: JSON.parse(JSON.stringify(MASTER_PRODUCTION_COUNCIL)),
    portfolio: JSON.parse(JSON.stringify(MASTER_PRODUCTION_PORTFOLIO)),
    revenue: JSON.parse(JSON.stringify(MASTER_PRODUCTION_REVENUE)),
    experiment: JSON.parse(JSON.stringify(MASTER_PRODUCTION_EXPERIMENT)),
    memory: JSON.parse(JSON.stringify(MASTER_PRODUCTION_MEMORY))
  };
}
