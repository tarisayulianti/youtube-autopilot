import fs from 'fs';
import path from 'path';
import { AutonomousPlannerDB } from './planner-types';

const DATA_DIR = path.join(process.cwd(), 'data');
const PLANNER_DB_FILE = path.join(DATA_DIR, 'planner_db.json');

const defaultPlannerDB: AutonomousPlannerDB = {
  planner_goals: [
    {
      id: "goal-001",
      type: "subscribers",
      targetValue: 100000,
      currentValue: 84200,
      unit: "Subscribers",
      priority: "high",
      status: "active",
      targetDate: "2026-09-30T00:00:00Z"
    },
    {
      id: "goal-002",
      type: "ctr",
      targetValue: 8.5,
      currentValue: 6.8,
      unit: "% Click-Through Rate",
      priority: "critical",
      status: "active",
      targetDate: "2026-07-15T00:00:00Z"
    },
    {
      id: "goal-003",
      type: "watch_time",
      targetValue: 500000,
      currentValue: 478000,
      unit: "Hours",
      priority: "medium",
      status: "active",
      targetDate: "2026-08-31T00:00:00Z"
    }
  ],
  planner_opportunities: [
    {
      id: "opp-001",
      title: "Scale-to-Zero Architecture Tutorial Gap",
      type: "gap",
      niche: "Education",
      audienceSegment: "Software Engineers",
      sourceIndicator: "Vector Index #42 + Causal Node hyp-001",
      confidenceScore: 94.5,
      potentialImpact: 88.0,
      detectedAt: "2026-06-18T00:00:00Z"
    },
    {
      id: "opp-002",
      title: "React Server Components Friction Analysis (Retention Spike opportunity)",
      type: "retention",
      niche: "Education",
      audienceSegment: "Frontend Developers",
      sourceIndicator: "Causal Connection rel-002 (Cognitive Saturation)",
      confidenceScore: 92.0,
      potentialImpact: 85.0,
      detectedAt: "2026-06-18T01:00:00Z"
    }
  ],
  planner_strategies: [
    {
      id: "strat-001",
      goalId: "goal-002",
      themes: [
        {
          id: "theme-001",
          themeName: "Programmatic Efficiency Decoupled Demos",
          pillarNiche: "Cloud Computing",
          focusGoalId: "goal-002",
          associatedOpportunityIds: ["opp-001"]
        }
      ],
      clusters: [
        {
          id: "cluster-001",
          themeId: "theme-001",
          clusterName: "Scale-to-Zero Real-World Interventions",
          estimatedVolume: 12000,
          strategicWeight: 90
        }
      ],
      candidates: [
        {
          id: "cand-001",
          clusterId: "cluster-001",
          suggestedTitle: "How We Scaled Our Container Cluster to Absolute $0.00",
          plannedCategory: "Education",
          primaryValueProposition: "Leverages hyp-001 specific numeric quantification rules ('$0.00') to double organic desktop browse CTR.",
          priorityScore: 92.5
        }
      ],
      plans: [
        {
          id: "plan-001",
          videoCandidateId: "cand-001",
          scheduledPublishDate: "2026-06-23T00:00:00Z",
          suggestedTimeUtc: "13:00",
          targetCtrRange: "7.8% - 9.2%",
          targetWatchTime: "45,000 mins"
        }
      ],
      createdAt: "2026-06-18T02:00:00Z",
      updatedAt: "2026-06-18T02:00:00Z"
    }
  ],
  planner_roadmaps: [
    {
      id: "rm-7d-001",
      timeframe: "7_days",
      title: "Intervene with $0.00 Container Scaling Blueprint",
      description: "Direct response video targeted to developer audience leveraging causal CTR quantification patterns.",
      priorityScore: 93.4,
      expectedImpact: "CTR rise matching high brow target (+1.8%)",
      confidenceScore: 95.0,
      strategicAlignment: 94,
      resourceEfficiency: 92,
      status: "planned"
    },
    {
      id: "rm-30d-001",
      timeframe: "30_days",
      title: "Abolish Synthesis Cognitive Overload Cohort Study",
      description: "Produce a modular code snippet breakdown delayed till Minute 2 after theoretical diagrams.",
      priorityScore: 91.2,
      expectedImpact: "Retention decay reduction (+3.5% retention at 30s marker)",
      confidenceScore: 93.0,
      strategicAlignment: 91,
      resourceEfficiency: 90,
      status: "planned"
    }
  ],
  planner_scores: [
    {
      id: "score-001",
      overallRoadmapConfidence: 94.2,
      strategySuccessRate: 93.5,
      replanningReliability: 96.8,
      opportunityDetectionDensity: 89.4,
      timestamp: "2026-06-18T05:00:00Z"
    }
  ],
  planner_history: [
    {
      id: "hist-001",
      timestamp: "2026-06-18T02:00:00Z",
      actionType: "Goal Initialization",
      meta: "Subscribers and CTR goals configured into the autonomous objective grid."
    }
  ],
  replanning_events: [
    {
      id: "rep-001",
      timestamp: "2026-06-18T03:30:00Z",
      triggerSource: "Reality Validation Drift (Next.js 16)",
      reason: "Detected title drift for Next.js 16 content. Actively demoted title keywords in strategic roadmap to protect CTR.",
      actionsTaken: [
        "Downgraded video candidates focusing on legacy Next.js frameworks",
        "Upgraded Container architectures as higher-priority alternatives",
        "Regenerated 7-day and 30-day publishing roadmaps"
      ]
    }
  ],
  lastWatchdogRun: "2026-06-18T05:00:00Z"
};

export function getPlannerDB(): AutonomousPlannerDB {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(PLANNER_DB_FILE)) {
    savePlannerDB(defaultPlannerDB);
    return defaultPlannerDB;
  }

  try {
    const raw = fs.readFileSync(PLANNER_DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse planner_db.json. Resetting with default values.", e);
    savePlannerDB(defaultPlannerDB);
    return defaultPlannerDB;
  }
}

export function savePlannerDB(data: AutonomousPlannerDB): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(PLANNER_DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}
