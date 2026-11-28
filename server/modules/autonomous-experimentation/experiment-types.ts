export type HypothesisStatus = 'Backlog' | 'Targeted' | 'InDesign' | 'Active' | 'Validated' | 'Rejected' | 'Archived';
export type ExperimentStatus = 'Proposed' | 'Running' | 'Paused' | 'Succeeded' | 'Failed' | 'Killed';
export type MetricType = 'CTR' | 'Retention' | 'CPM' | 'ViewerEngagement' | 'PublishingFrequency' | 'AudienceGrowth';

export interface StrategicHypothesis {
  id: string;
  title: string;
  statement: string; // If X happens, then Y will improve
  originSource: 'Reality Validation' | 'Causal Intelligence' | 'Executive Memory' | 'Portfolio Governance' | 'Autonomous Planner';
  priorityScore: number | null;
  confidenceScore: number | null;
  status: HypothesisStatus;
  createdAt: string;
  tags: string[];
}

export interface MetricThresholds {
  metric: MetricType;
  controlMin: number;
  controlAverage: number;
  variantTargetMin: number;
  statisticalConfidenceRequired: number; // e.g., 95%
}

export interface ExperimentVariant {
  name: string; // e.g., "Control", "A", "B"
  description: string;
  isControl: boolean;
  sampleSize: number;
  cumulativeBudgetSpent: number;
  currentValue: number; // e.g., 4.5% CTR
}

export interface Experiment {
  id: string;
  hypothesisId: string;
  name: string;
  description: string;
  status: ExperimentStatus;
  targetMetric: MetricType;
  confidenceTarget: number; // e.g., 95
  currentConfidenceLevel: number; // standard p-value conversion confidence
  budgetLimit: number;
  riskScore: number | null; // 0 - 100, null bila belum dinilai dari data nyata
  variants: ExperimentVariant[];
  startedAt?: string;
  endedAt?: string;
  killReason?: string;
  liftPercent: number; // e.g., +12.3%
  statSignificant: boolean;
  executionLogs: string[];
}

export interface ExperimentWatchdogEvent {
  id: string;
  timestamp: string;
  experimentId: string;
  eventType: 'BUDGET_EXCEEDED' | 'POLICY_VIOLATION' | 'UNDERPERFORMANCE' | 'MUTATION_DRIFT' | 'KILL_SWITCH_ACT';
  message: string;
  severity: 'low' | 'medium' | 'high';
  resolved: boolean;
}

export interface CategoryQMetrics {
  safetyScore: number; // e.g., 95
  accuracyScore: number; // e.g., 92
  reliabilityScore: number; // e.g., 94
  isCertified: boolean;
}

export interface ExperimentationState {
  hypotheses: StrategicHypothesis[];
  experiments: Experiment[];
  watchdogEvents: ExperimentWatchdogEvent[];
  lastWatchdogRun?: string;
  categoryQ: CategoryQMetrics;
}
