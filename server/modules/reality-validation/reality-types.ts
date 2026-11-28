export interface PredictionRecord {
  predictionId: string;
  sourceModule: 'Learning Brain' | 'Channel Twin' | 'Counterfactual Simulator' | 'Execution Engine' | 'CEO Readiness';
  timestamp: string;
  predictedCTR: number;        // e.g., percentage like 6.5
  predictedRetention: number;  // e.g., percentage like 55.4
  predictedWatchTime: number;  // hours
  predictedSubscribers: number; // count
  predictedViews: number;      // views
  predictedConfidence: number; // 0-100%
  predictionMetadata?: Record<string, any>;
}

export interface ActualOutcome {
  outcomeId: string;
  timestamp: string;
  actualCTR: number;
  actualRetention: number;
  actualWatchTime: number;
  actualSubscribers: number;
  actualViews: number;
  actualImpressions: number;
}

export interface PredictionValidation {
  validationId: string;
  predictionId: string;
  timestamp: string;
  sourceModule: string;
  ctrError: number;        // percentage absolute error of prediction (e.g. 5.4%)
  retentionError: number;  // absolute error
  watchTimeError: number;  // absolute error
  subscriberError: number; // absolute error
  viewsError: number;      // absolute error
  confidenceError: number;  // delta error
  validationAccuracy: number; // overall accuracy score for this validation (0-100)
  predictionReliability: number; // weighted reliability (0-100)
  penaltyApplied: boolean;
  rewardApplied: boolean;
}

export interface CalibrationHistory {
  calibrationId: string;
  timestamp: string;
  targetLayer: 'Brain Pattern' | 'Meta Pattern' | 'Knowledge Graph' | 'Twin Preference' | 'Simulation Confidence' | 'Certification Confidence';
  modificationType: 'reward' | 'penalty';
  previousValue: number;
  newValue: number;
  reason: string;
}

export interface DriftEvent {
  eventId: string;
  timestamp: string;
  driftType: 'Prediction Drift' | 'Twin Drift' | 'Brain Drift' | 'Knowledge Drift' | 'Simulation Drift' | 'Certification Drift';
  driftSeverity: 'low' | 'medium' | 'high';
  driftTrend: 'upward' | 'downward' | 'fluctuating';
  driftVelocity: number;      // points per period
  driftRisk: number;          // 0-100 hazard rating
  message: string;
}

export interface RealityAuditReport {
  auditId: string;
  timestamp: string;
  realityAccuracyScore: number;   // 0-100 metric based on validations
  realityConfidenceScore: number; // 0-100
  realityFreshnessScore: number;  // 0-100
  realityDriftScore: number;      // 0-100 (high score means low drift)
  realityReliabilityScore: number;// 0-100
  overallRealityIndex: number;    // overall blended index 0-100
}

export interface RealityValidationDB {
  prediction_records: PredictionRecord[];
  actual_outcomes: ActualOutcome[];
  prediction_validations: PredictionValidation[];
  calibration_history: CalibrationHistory[];
  drift_events: DriftEvent[];
  reality_audits: RealityAuditReport[];
  lastWatchdogRun: string | null;
}
