export type SafetyVerdict = 'SAFE' | 'CAUTION' | 'CRITICAL' | 'LOCKDOWN';

export interface SafetyRegulatorSignal {
  status: SafetyVerdict;
  overallScore: number; // 0 to 100
  lastEvaluationTimestamp: string;
  mitigationActive: boolean;
}

export function evaluateSystemSafety(
  stabilityScore: number,
  recursionSafety: number,
  throttleEfficiency: number,
  boundaryCompliance: number
): SafetyRegulatorSignal {
  // Compute System Safety Index (SSI)
  // SSI = (Stability Score * 0.35) + (Recursion Safety * 0.25) + (Throttle Efficiency * 0.20) + (Boundary Compliance * 0.20)
  const overallScore = Math.round(
    stabilityScore * 0.35 +
    recursionSafety * 0.25 +
    throttleEfficiency * 0.20 +
    boundaryCompliance * 0.20
  );

  let status: SafetyVerdict = 'SAFE';
  let mitigationActive = false;

  if (overallScore < 60) {
    status = 'LOCKDOWN';
    mitigationActive = true;
  } else if (overallScore < 80) {
    status = 'CRITICAL';
    mitigationActive = true;
  } else if (overallScore < 92) {
    status = 'CAUTION';
    mitigationActive = true;
  }

  return {
    status,
    overallScore,
    lastEvaluationTimestamp: new Date().toISOString(),
    mitigationActive
  };
}
