export type MaturityLevel = 'LEVEL 0' | 'LEVEL 1' | 'LEVEL 2' | 'LEVEL 3' | 'LEVEL 4';

export interface AuditMetrics {
  predictionAccuracy: number; // Cat 1
  twinAccuracy: number;       // Cat 2
  simulationAccuracy: number; // Cat 3
  patternStability: number;   // Cat 4
  knowledgeConfidence: number;// Cat 5
  brainHealth: number;        // Cat 6
  dataQuality: number;        // Cat 7
  reliability: number;        // Cat 8
  executionReadiness?: number; // Optional execution lobe (Module 23 integration)
}

export interface PredictionErrorMetrics {
  mape: number;
  mae: number;
  rmse: number;
  confidenceError: number;
}

export interface TwinValidationMetrics {
  preferenceMatchRate: number;
  topicValidationScore: number;
  publishingMatchRate: number;
  riskToleranceAccuracy: number;
}

export interface SimulationPerformanceMetrics {
  opportunityGapPrecision: number;
  simulationRecall: number;
  expectedGainAccuracy: number;
}

export interface PatternStabilityMetrics {
  patternDrift: number;
  confidenceDecay: number;
  survivalRate: number;
  metaPatternConsistency: number;
}

export interface KnowledgeGraphConfidenceMetrics {
  nodeConfidence: number;
  relationshipConfidence: number;
  graphDensity: number;
  orphanNodeRatio: number;
}

export interface BrainHealthMetrics {
  learningFrequency: number;
  validationAccuracy: number;
  metaPatternQuality: number;
  evolutionSuccessRate: number;
  freshnessIndex: number;
}

export interface DataQualityMetrics {
  missingDataPercent: number;
  nullMetricsCount: number;
  brokenReferencesCount: number;
  orphanRecordsCount: number;
  duplicateRecordsPercent: number;
}

export interface SystemReliabilityMetrics {
  apiFailurePercent: number;
  syncRecoveryEvents: number;
  watchdogRecoveries: number;
  routeAvailabilityPct: number;
  storageIntegrityCheckPass: boolean;
}

export interface FailureAnalytic {
  id: string;
  category: string;
  title: string;
  reason: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedRecoveryImpact: number; // e.g. +15 points
}

export interface CEORecommendation {
  id: string;
  title: string;
  action: string;
  targetMetric: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedImpactHours: number;
}

export interface CEOReadinessReport {
  reportId: string;
  auditDate: string;
  overallScore: number;
  maturityLevel: MaturityLevel;
  metrics: AuditMetrics;
  predictionDetails: PredictionErrorMetrics;
  twinDetails: TwinValidationMetrics;
  simulationDetails: SimulationPerformanceMetrics;
  stabilityDetails: PatternStabilityMetrics;
  knowledgeDetails: KnowledgeGraphConfidenceMetrics;
  brainDetails: BrainHealthMetrics;
  dataQualityDetails: DataQualityMetrics;
  reliabilityDetails: SystemReliabilityMetrics;
  executionDetails?: {
    score: number;
    queueReliability: number;
    executionReliability: number;
    approvalStability: number;
    actionSuccessRate: number;
    executionRiskIndex: number | null;
  };
  failures: FailureAnalytic[];
  recommendations: CEORecommendation[];
}

export interface CeoMaturityHistoryLog {
  date: string;
  overallScore: number;
  maturityLevel: MaturityLevel;
}

export interface CEOReadinessDB {
  ceo_readiness_reports: CEOReadinessReport[];
  ceo_readiness_history: CeoMaturityHistoryLog[];
  ceo_readiness_scores: number[];
  ceo_readiness_failures: FailureAnalytic[];
  ceo_readiness_recommendations: CEORecommendation[];
}
