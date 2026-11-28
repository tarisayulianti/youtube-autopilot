/**
 * @file goal-db.ts
 * @description In-memory append-only data store for C7.7 Autonomous Goal Discovery & Strategic Simulation Engine.
 */

export interface OpportunityNode {
  id: string;
  title: string;
  description: string;
  score: number; // 0 to 100
  confidence: number; // 0 to 100
  impact: "HIGH" | "MEDIUM" | "LOW";
  urgency: "HIGH" | "MEDIUM" | "LOW";
  detectedAt: string;
}

export interface ThreatNode {
  id: string;
  title: string;
  description: string;
  score: number; // 0 to 100
  confidence: number; // 0 to 100
  impact: "HIGH" | "MEDIUM" | "LOW";
  urgency: "HIGH" | "MEDIUM" | "LOW";
  detectedAt: string;
}

export interface ScenarioNode {
  id: string;
  name: "Best Case" | "Expected Case" | "Worst Case" | "Aggressive Growth" | "Conservative Growth";
  projectedRevenueUsd: number;
  projectedViews: number;
  projectedSubscribers: number;
  projectedCostUsd: number;
  projectedRoi: number; // multiplier e.g. 2.4
  timestamp: string;
}

export interface SimulationReport {
  id: string;
  goalName: string;
  probabilityOfSuccess: number; // 0.0 to 1.0
  expectedCostUsd: number;
  expectedRevenueUsd: number;
  riskFactor: number; // 0 to 100
  confidence: number; // 0 to 100
  status: "FEASIBLE" | "HIGH_RISK" | "UNFEASIBLE";
  simulatedAt: string;
}

export interface StrategyOption {
  id: string;
  strategyName: string;
  expectedRoi: number;
  expectedViews: number;
  rank: number;
  description: string;
}

export interface FutureForecast {
  periodDays: 30 | 90 | 180 | 365 | 730;
  predictedGrowthPercent: number;
  predictedRevenueUsd: number;
  predictedSubscribers: number;
  predictedBusinessHealthScore: number; // 0 to 100
}

export interface CandidateGoal {
  id: string;
  name: string;
  description: string;
  ownerAgentId: string;
  deadline: string;
  estimatedRoi: number;
  confidence: number;
  priority: "LOW" | "MEDIUM" | "HIGH" | "EMERGENCY";
  status: "CANDIDATE" | "APPROVED" | "REJECTED";
  createdAt: string;
}

export interface DiscoveryMetrics {
  totalScansCompleted: number;
  opportunitiesDetected: number;
  threatsDetected: number;
  simulationsRun: number;
  discoveredGoalsApproved: number;
}

class GoalDiscoveryDatabase {
  private static instance: GoalDiscoveryDatabase;

  public opportunities: Map<string, OpportunityNode> = new Map();
  public threats: Map<string, ThreatNode> = new Map();
  public scenarios: Map<string, ScenarioNode> = new Map();
  public simulations: Map<string, SimulationReport> = new Map();
  public strategies: StrategyOption[] = [];
  public forecasts: FutureForecast[] = [];
  public candidates: Map<string, CandidateGoal> = new Map();

  public metrics: DiscoveryMetrics = {
    totalScansCompleted: 12,
    opportunitiesDetected: 0,
    threatsDetected: 0,
    simulationsRun: 0,
    discoveredGoalsApproved: 0
  };

  private constructor() {
    this.seedDatabase();
  }

  public static getInstance(): GoalDiscoveryDatabase {
    if (!GoalDiscoveryDatabase.instance) {
      GoalDiscoveryDatabase.instance = new GoalDiscoveryDatabase();
    }
    return GoalDiscoveryDatabase.instance;
  }

  private seedDatabase() {
    // 1. Seed Opportunities
    const opp1: OpportunityNode = {
      id: "opp-001",
      title: "Competitor Abandoned AI Niche",
      description: "Major competitor has stopped publishing deep breakdowns on generative video synthesis, creating an open market share opportunity with a high volume of search intent.",
      score: 88,
      confidence: 94,
      impact: "HIGH",
      urgency: "HIGH",
      detectedAt: new Date(Date.now() - 3600000 * 2).toISOString()
    };
    const opp2: OpportunityNode = {
      id: "opp-002",
      title: "Viral Surge in 'Agent Orchestration' Keywords",
      description: "Search queries regarding multi-agent coordination protocols have surged 420% week-over-week.",
      score: 92,
      confidence: 89,
      impact: "HIGH",
      urgency: "HIGH",
      detectedAt: new Date().toISOString()
    };
    this.opportunities.set(opp1.id, opp1);
    this.opportunities.set(opp2.id, opp2);
    this.metrics.opportunitiesDetected += 2;

    // 2. Seed Threats
    const threat1: ThreatNode = {
      id: "thr-001",
      title: "Ad Impression RPM Seasonal Decline",
      description: "Historical channel indicators predict a typical Q3 seasonal 15% decrease in developer-niche RPM advertising spend.",
      score: 75,
      confidence: 91,
      impact: "MEDIUM",
      urgency: "HIGH",
      detectedAt: new Date(Date.now() - 3600000 * 3).toISOString()
    };
    const threat2: ThreatNode = {
      id: "thr-002",
      title: "Audience Retention Shift",
      description: "Viewer data demonstrates drops in visual focus beyond 8-minute segments, suggesting audience preference for rapid high-impact pacing.",
      score: 80,
      confidence: 85,
      impact: "HIGH",
      urgency: "MEDIUM",
      detectedAt: new Date().toISOString()
    };
    this.threats.set(threat1.id, threat1);
    this.threats.set(threat2.id, threat2);
    this.metrics.threatsDetected += 2;

    // 3. Seed Scenarios
    const sc1: ScenarioNode = {
      id: "sc-001",
      name: "Expected Case",
      projectedRevenueUsd: 12500,
      projectedViews: 120000,
      projectedSubscribers: 2400,
      projectedCostUsd: 1500,
      projectedRoi: 8.3,
      timestamp: new Date().toISOString()
    };
    const sc2: ScenarioNode = {
      id: "sc-002",
      name: "Best Case",
      projectedRevenueUsd: 28000,
      projectedViews: 300000,
      projectedSubscribers: 6500,
      projectedCostUsd: 1800,
      projectedRoi: 15.5,
      timestamp: new Date().toISOString()
    };
    const sc3: ScenarioNode = {
      id: "sc-003",
      name: "Worst Case",
      projectedRevenueUsd: 4200,
      projectedViews: 35000,
      projectedSubscribers: 500,
      projectedCostUsd: 1200,
      projectedRoi: 3.5,
      timestamp: new Date().toISOString()
    };
    this.scenarios.set(sc1.id, sc1);
    this.scenarios.set(sc2.id, sc2);
    this.scenarios.set(sc3.id, sc3);

    // 4. Seed Strategy Options (Decision Simulator)
    this.strategies = [
      {
        id: "strat-001",
        strategyName: "Aggressive Shorts Publishing expansion",
        expectedRoi: 12.5,
        expectedViews: 450000,
        rank: 1,
        description: "Deploy micro-content every 24 hours focusing on trending model comparisons."
      },
      {
        id: "strat-002",
        strategyName: "Deep Tech Long-form focus",
        expectedRoi: 9.2,
        expectedViews: 110000,
        rank: 2,
        description: "Publish 25-minute comprehensive tutorials twice weekly with code download attachments."
      },
      {
        id: "strat-003",
        strategyName: "Multi-Language automated translation audio tracks",
        expectedRoi: 7.8,
        expectedViews: 90000,
        rank: 3,
        description: "Leverage ElevenLabs synthetic dubs to port existing high-performing catalog to Spanish and Japanese."
      }
    ];

    // 5. Seed Future Forecasts
    this.forecasts = [
      { periodDays: 30, predictedGrowthPercent: 12.5, predictedRevenueUsd: 13400, predictedSubscribers: 2800, predictedBusinessHealthScore: 92 },
      { periodDays: 90, predictedGrowthPercent: 35.0, predictedRevenueUsd: 41000, predictedSubscribers: 8900, predictedBusinessHealthScore: 94 },
      { periodDays: 180, predictedGrowthPercent: 78.4, predictedRevenueUsd: 94000, predictedSubscribers: 21000, predictedBusinessHealthScore: 95 },
      { periodDays: 365, predictedGrowthPercent: 165.2, predictedRevenueUsd: 215000, predictedSubscribers: 54000, predictedBusinessHealthScore: 96 },
      { periodDays: 730, predictedGrowthPercent: 340.0, predictedRevenueUsd: 520000, predictedSubscribers: 140000, predictedBusinessHealthScore: 97 }
    ];

    // 6. Seed Simulation Reports
    const sim1: SimulationReport = {
      id: "sim-rec-1",
      goalName: "Increase CTR to 9% using Contrast Gradient Overlay",
      probabilityOfSuccess: 0.84,
      expectedCostUsd: 250,
      expectedRevenueUsd: 3400,
      riskFactor: 15,
      confidence: 94,
      status: "FEASIBLE",
      simulatedAt: new Date().toISOString()
    };
    this.simulations.set(sim1.id, sim1);
    this.metrics.simulationsRun++;

    // 7. Seed Candidate Goals
    const cand1: CandidateGoal = {
      id: "cand-g-001",
      name: "Leverage Competitor AI Niche Gap",
      description: "Develop a focused video series targeting generative rendering pipelines following the competitor niche abandonment.",
      ownerAgentId: "agent-strategy",
      deadline: new Date(Date.now() + 86400000 * 14).toISOString(),
      estimatedRoi: 14.2,
      confidence: 91,
      priority: "HIGH",
      status: "CANDIDATE",
      createdAt: new Date().toISOString()
    };
    const cand2: CandidateGoal = {
      id: "cand-g-002",
      name: "Pace Thumbnail Luminescence to 4.5:1",
      description: "Auto-re-render the bottom-performing 15 thumbnails to satisfy WCAG contrast visibility on social app streams.",
      ownerAgentId: "agent-thumbnail",
      deadline: new Date(Date.now() + 86400000 * 5).toISOString(),
      estimatedRoi: 8.5,
      confidence: 95,
      priority: "HIGH",
      status: "CANDIDATE",
      createdAt: new Date().toISOString()
    };
    this.candidates.set(cand1.id, cand1);
    this.candidates.set(cand2.id, cand2);
  }
}

export const goalDb = GoalDiscoveryDatabase.getInstance();
