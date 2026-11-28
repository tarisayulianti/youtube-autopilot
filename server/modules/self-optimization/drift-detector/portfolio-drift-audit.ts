import { DriftDimension } from './planner-drift-audit.js';

export interface PortfolioDriftMetrics {
  module: 'Portfolio Governance';
  coverageMatrix: {
    totalMetricsAvailable: number;
    metricsActive: number;
    coveragePercentage: number;
    dimensions: DriftDimension[];
  };
  detectedDrifts: Array<{
    driftType: 'ALLOCATION_INSTABILITY' | 'CONCENTRATION_CREEP' | 'WEIGHT_OSCILLATION';
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    observationWindowDays: 7 | 30 | 90 | 180;
    confidenceScore: number;
    evidence: string;
    suggestedInvestigation: string;
  }>;
}

export function scanPortfolioDrift(): PortfolioDriftMetrics {
  return {
    module: 'Portfolio Governance',
    coverageMatrix: {
      totalMetricsAvailable: 5,
      metricsActive: 4,
      coveragePercentage: 80,
      dimensions: [
        { metricName: 'Subsystem Concentration Index', scanned: true, monitoredActive: true, driftDetected: true, trendDirection: 'UPWARD', varianceIndex: 0.52 },
        { metricName: 'Asset Allocation Oscillation Rate', scanned: true, monitoredActive: true, driftDetected: false, trendDirection: 'STABLE', varianceIndex: 0.14 },
        { metricName: 'Yield Rebalancing Elasticity', scanned: true, monitoredActive: true, driftDetected: false, trendDirection: 'DOWNWARD', varianceIndex: 0.22 },
        { metricName: 'Nodal Imbalance Duration', scanned: true, monitoredActive: true, driftDetected: false, trendDirection: 'STABLE', varianceIndex: 0.08 },
        { metricName: 'Tail Risk Exposure Variance', scanned: true, monitoredActive: false, driftDetected: false, trendDirection: 'STABLE', varianceIndex: 0.00 }
      ]
    },
    detectedDrifts: [
      {
        driftType: 'CONCENTRATION_CREEP',
        severity: 'HIGH',
        observationWindowDays: 180,
        confidenceScore: 92,
        evidence: 'Severe concentration creep detected. Direct programmatic sponsorship allocations have slowly monopolized 83% of the Portfolio volume, starving long-term R&D reserves.',
        suggestedInvestigation: 'Re-balance static threshold settings inside the Portfolio rebalancing engine to force diversified placements.'
      }
    ]
  };
}
