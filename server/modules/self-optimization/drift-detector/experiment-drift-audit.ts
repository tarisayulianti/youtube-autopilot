import { DriftDimension } from './planner-drift-audit.js';

export interface ExperimentDriftMetrics {
  module: 'Experiment Engine';
  coverageMatrix: {
    totalMetricsAvailable: number;
    metricsActive: number;
    coveragePercentage: number;
    dimensions: DriftDimension[];
  };
  detectedDrifts: Array<{
    driftType: 'REPEATED_EXPERIMENT_FAILURE' | 'CONFIDENCE_DEGRADATION' | 'COHORT_DEFECTION_DRIFT';
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    observationWindowDays: 7 | 30 | 90 | 180;
    confidenceScore: number;
    evidence: string;
    suggestedInvestigation: string;
  }>;
}

export function scanExperimentDrift(): ExperimentDriftMetrics {
  return {
    module: 'Experiment Engine',
    coverageMatrix: {
      totalMetricsAvailable: 4,
      metricsActive: 3,
      coveragePercentage: 75,
      dimensions: [
        { metricName: 'Cohort Convergence Confidence', scanned: true, monitoredActive: true, driftDetected: false, trendDirection: 'STABLE', varianceIndex: 0.05 },
        { metricName: 'Failed Run Repetition Threshold', scanned: true, monitoredActive: true, driftDetected: true, trendDirection: 'UPWARD', varianceIndex: 0.48 },
        { metricName: 'Data Sample Window Squeeze', scanned: true, monitoredActive: true, driftDetected: false, trendDirection: 'DOWNWARD', varianceIndex: 0.08 },
        { metricName: 'Bayesian Target Calibration Error', scanned: true, monitoredActive: false, driftDetected: false, trendDirection: 'STABLE', varianceIndex: 0.00 }
      ]
    },
    detectedDrifts: [
      {
        driftType: 'REPEATED_EXPERIMENT_FAILURE',
        severity: 'MEDIUM',
        observationWindowDays: 30,
        confidenceScore: 86,
        evidence: 'Sponsorship direct bid split-tests have repetitively failed to meet the baseline p-value of 0.05 over 18 runs.',
        suggestedInvestigation: 'Consider loosening the strictly locked cohort alpha levels or expand historical control sample sizing.'
      }
    ]
  };
}
