export interface ChangeImpactForecast {
  packageId: string;
  expectedLatencyDeltaMs: number;
  expectedReliabilityScoreShift: number; // e.g. +0.02
  revenueEfficiencyGrowthPercent: number;
  memoryOverheadShiftPercent: number;
  unintendedSideEffectsSeverity: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
  forecastConfidenceScore: number; // 0 to 100
}

export function forecastChangeImpact(packageId: string): ChangeImpactForecast {
  if (packageId === 'PKG-M20-002') {
    return {
      packageId,
      expectedLatencyDeltaMs: -14.2,
      expectedReliabilityScoreShift: 0.8,
      revenueEfficiencyGrowthPercent: 1.2,
      memoryOverheadShiftPercent: -4.5,
      unintendedSideEffectsSeverity: 'NONE',
      forecastConfidenceScore: 92
    };
  }

  // Default forecast for PKG-M20-001 or general packages
  return {
    packageId,
    expectedLatencyDeltaMs: -45.8,
    expectedReliabilityScoreShift: 1.4,
    revenueEfficiencyGrowthPercent: 3.6,
    memoryOverheadShiftPercent: 0.2,
    unintendedSideEffectsSeverity: 'LOW',
    forecastConfidenceScore: 94
  };
}
