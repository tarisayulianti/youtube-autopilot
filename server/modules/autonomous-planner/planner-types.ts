export interface PlannerGoal {
  id: string;
  type: 'subscribers' | 'watch_time' | 'ctr' | 'revenue' | 'velocity';
  targetValue: number;
  currentValue: number;
  unit: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'achieved' | 'missed';
  targetDate: string;
}

export interface PlannerOpportunity {
  id: string;
  title: string;
  type: 'topic' | 'style' | 'retention' | 'ctr' | 'gap';
  niche: string;
  audienceSegment: string;
  sourceIndicator: string; // e.g. "Causal Node X + Contrast Drift"
  confidenceScore: number | null; // 0-100, null bila tidak terukur
  potentialImpact: number | null; // 0-100 score, null bila tidak terukur
  detectedAt: string;
}

export interface StrategicTheme {
  id: string;
  themeName: string;
  pillarNiche: string;
  focusGoalId: string;
  associatedOpportunityIds: string[];
}

export interface ContentCluster {
  id: string;
  themeId: string;
  clusterName: string;
  estimatedVolume: number;
  strategicWeight: number; // 0-100
}

export interface VideoCandidate {
  id: string;
  clusterId: string;
  suggestedTitle: string;
  plannedCategory: string;
  primaryValueProposition: string;
  priorityScore: number | null; // calculated priority, null bila tanpa data
}

export interface PublishingPlan {
  id: string;
  videoCandidateId: string;
  scheduledPublishDate: string;
  suggestedTimeUtc: string;
  targetCtrRange: string;
  targetWatchTime: string;
}

export interface PlannerStrategy {
  id: string;
  goalId: string;
  themes: StrategicTheme[];
  clusters: ContentCluster[];
  candidates: VideoCandidate[];
  plans: PublishingPlan[];
  createdAt: string;
  updatedAt: string;
}

export interface RoadmapItem {
  id: string;
  timeframe: '7_days' | '30_days' | '90_days';
  title: string;
  description: string;
  priorityScore: number | null;
  expectedImpact: string;
  confidenceScore: number | null;
  strategicAlignment: number | null;
  resourceEfficiency: number | null;
  status: 'planned' | 'in_progress' | 'completed' | 'downgraded' | 'upgraded';
  policyCompliance?: number;
  policyRisk?: number;
}

export interface PlannerScore {
  id: string;
  overallRoadmapConfidence: number | null; // 0-100, null bila belum terukur
  strategySuccessRate: number | null; // 0-100, null bila belum terukur
  replanningReliability: number | null; // 0-100, null bila belum terukur
  opportunityDetectionDensity: number | null; // 0-100, null bila belum terukur
  timestamp: string;
}

export interface ReplanningEvent {
  id: string;
  timestamp: string;
  triggerSource: string; // e.g. "Reality Validation Drift"
  reason: string;
  actionsTaken: string[];
}

export interface PlannerHistory {
  id: string;
  timestamp: string;
  actionType: string;
  meta: string;
}

export interface AutonomousPlannerDB {
  planner_goals: PlannerGoal[];
  planner_opportunities: PlannerOpportunity[];
  planner_strategies: PlannerStrategy[];
  planner_roadmaps: RoadmapItem[];
  planner_scores: PlannerScore[];
  planner_history: PlannerHistory[];
  replanning_events: ReplanningEvent[];
  lastWatchdogRun: string | null;
}
