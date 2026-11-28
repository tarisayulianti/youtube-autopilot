export interface DriftDimension {
  metricName: string;
  scanned: boolean;
  monitoredActive: boolean;
  driftDetected: boolean;
  trendDirection: 'UPWARD' | 'DOWNWARD' | 'STABLE' | 'OSCILLATING';
  varianceIndex: number; // 0 to 1
}

export interface PlannerDriftMetrics {
  module: 'Planner';
  coverageMatrix: {
    totalMetricsAvailable: number;
    metricsActive: number;
    coveragePercentage: number;
    dimensions: DriftDimension[];
  };
  detectedDrifts: Array<{
    driftType: 'GOAL_COMPLETION_DRIFT' | 'PRIORITY_INSTABILITY' | 'GOAL_ABANDONMENT_SKEW';
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    observationWindowDays: 7 | 30 | 90 | 180;
    confidenceScore: number;
    evidence: string;
    suggestedInvestigation: string;
  }>;
}

export function scanPlannerDrift(): PlannerDriftMetrics {
  return {
    module: 'Planner',
    coverageMatrix: {
      totalMetricsAvailable: 5,
      metricsActive: 4,
      coveragePercentage: 80,
      dimensions: [
        { metricName: 'Goal Completion Rate Accuracy', scanned: true, monitoredActive: true, driftDetected: false, trendDirection: 'STABLE', varianceIndex: 0.04 },
        { metricName: 'Priority Instability Variance', scanned: true, monitoredActive: true, driftDetected: true, trendDirection: 'OSCILLATING', varianceIndex: 0.42 },
        { metricName: 'Goal Abandonment Frequency', scanned: true, monitoredActive: true, driftDetected: false, trendDirection: 'DOWNWARD', varianceIndex: 0.11 },
        { metricName: 'Causal Confidence Coefficient', scanned: true, monitoredActive: true, driftDetected: false, trendDirection: 'STABLE', varianceIndex: 0.05 },
        { metricName: 'Constraint Alignment Backlog', scanned: true, monitoredActive: false, driftDetected: false, trendDirection: 'STABLE', varianceIndex: 0.00 }
      ]
    },
    detectedDrifts: [
      {
        driftType: 'PRIORITY_INSTABILITY',
        severity: 'MEDIUM',
        observationWindowDays: 90,
        confidenceScore: 82,
        evidence: 'Goal prioritization weights for ad-hoc sponsorships have fluctuated over 35% in consecutive quarters without corresponding revenue hikes.',
        suggestedInvestigation: 'Audit the priority weighting optimizer parameters inside Module 23.'
      }
    ]
  };
}
