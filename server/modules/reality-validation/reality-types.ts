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
  // null = tidak ada data nyata untuk metrik ini (bukan angka default karangan).
  actualCTR: number | null;
  actualRetention: number | null;
  actualWatchTime: number | null;
  actualSubscribers: number | null;
  actualViews: number | null;
  actualImpressions: number | null;
}

export interface PredictionValidation {
  validationId: string;
  predictionId: string;
  timestamp: string;
  sourceModule: string;
  // null = pasangan prediksi vs aktual tidak tersedia untuk metrik ini.
  ctrError: number | null;        // percentage absolute error of prediction (e.g. 5.4%)
  retentionError: number | null;  // absolute error
  watchTimeError: number | null;  // absolute error
  subscriberError: number | null; // absolute error
  viewsError: number | null;      // absolute error
  confidenceError: number | null;  // delta error (null = tidak ada baseline validasi yang sah)
  validationAccuracy: number | null; // overall accuracy score for this validation (0-100)
  predictionReliability: number | null; // weighted reliability (0-100)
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
  // null = belum ada validasi/data untuk menghitung skor ini (bukan 93/91/95 karangan).
  realityAccuracyScore: number | null;   // 0-100 metric based on validations
  realityConfidenceScore: number | null; // 0-100
  realityFreshnessScore: number | null;  // 0-100
  realityDriftScore: number | null;      // 0-100 (high score means low drift)
  realityReliabilityScore: number | null;// 0-100
  overallRealityIndex: number | null;    // overall blended index 0-100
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
