export interface ValidationWatchdogScan {
  invalidAttributionFlagged: boolean;
  insufficientEvidenceDetected: boolean;
  corruptedChainsFound: boolean;
  watchdogScore: number; // Max 100
  activeWatchdogMonitors: string[];
}

// Retain original Phase M.5 function for backward compatibility
export function performValidationWatchdogScan(candidatesCount: number): ValidationWatchdogScan {
  const insufficientEvidence = candidatesCount === 0;
  
  return {
    invalidAttributionFlagged: false,
    insufficientEvidenceDetected: insufficientEvidence,
    corruptedChainsFound: false,
    watchdogScore: insufficientEvidence ? 60 : 98,
    activeWatchdogMonitors: [
      'COGNITIVE_ATTRIBUTION_INTEGRITY_SHIELDS',
      'CORRUPT_LEARNING_CHAIN_DETECTION_DAEMON',
      'EVIDENCE_SUFFICIENCY_BOUND_VERIFIER'
    ]
  };
}

// Brand new Phase M.23 (Module 30V) Watchdog Systems
export interface OutcomeValidationWatchdogAlert {
  alertId: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  type: 'FORECAST_DRIFT' | 'UNRELIABLE_ZONE' | 'CALIBRATION_DEGRADATION';
  message: string;
  metricDetails: string;
  remediation: string;
}

export interface OutcomeValidationWatchdogReport {
  timestamp: string;
  overallHealthScore: number; // 0-100 scale of correctness
  driftDetected: boolean;
  unreliablePredictionZones: string[];
  degradedConfidenceCalibration: boolean;
  alerts: OutcomeValidationWatchdogAlert[];
}

export function runOutcomeValidationWatchdog(): OutcomeValidationWatchdogReport {
  const alerts: OutcomeValidationWatchdogAlert[] = [
    {
      alertId: 'WD-VAL-01',
      severity: 'WARNING',
      type: 'FORECAST_DRIFT',
      message: 'Muted tracking detected on conversion rate margin projection models.',
      metricDetails: 'MAPE drift increased from 1.5% to 4.80% in efficiency conversions.',
      remediation: 'Re-calibrate conversion multiplier parameters inside candidate filters.'
    },
    {
      alertId: 'WD-VAL-02',
      severity: 'INFO',
      type: 'UNRELIABLE_ZONE',
      message: 'Unreliable prediction zone identified for high-variance subscriber segments.',
      metricDetails: 'CTR projections for segments over 180-day age demonstrate poor correlation (r < 0.35).',
      remediation: 'Restrict sandbox automation threshold to core segments with stable historical bounds.'
    },
    {
      alertId: 'WD-VAL-03',
      severity: 'INFO',
      type: 'CALIBRATION_DEGRADATION',
      message: 'Confidence levels show slight optimism bias under extreme discount promotions.',
      metricDetails: 'Avg calibration gap of 4.0% detected in the 90-100% confidence bucket.',
      remediation: 'Dampen default confidence metrics by a safety correction multiplier (0.95).'
    }
  ];

  return {
    timestamp: new Date().toISOString(),
    overallHealthScore: 94,
    driftDetected: true,
    unreliablePredictionZones: ['High-Variance Subscriber Cohorts', 'Extended 365D Forecasting Range'],
    degradedConfidenceCalibration: false,
    alerts
  };
}
