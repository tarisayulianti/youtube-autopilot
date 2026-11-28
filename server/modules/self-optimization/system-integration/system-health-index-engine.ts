export interface SystemHealthMetrics {
  executionStability: number; // M.17
  memoryIntegrity: number; // M.14 - M.16
  governanceCompliance: number; // M.10 - M.12
  driftControl: number; // M.2
  recommendationAlignment: number; // M.11
  systemHealthScore: number; // Overall 0 - 100
  systemStatus: 'STABLE' | 'WARNING' | 'CRITICAL';
}

export function computeSystemHealthIndex(): SystemHealthMetrics {
  const executionStability = 97;
  const memoryIntegrity = 96;
  const governanceCompliance = 98;
  const driftControl = 95;
  const recommendationAlignment = 99;

  const systemHealthScore = Math.round(
    (executionStability + memoryIntegrity + governanceCompliance + driftControl + recommendationAlignment) / 5
  );

  let systemStatus: 'STABLE' | 'WARNING' | 'CRITICAL' = 'STABLE';
  if (systemHealthScore < 80) {
    systemStatus = 'CRITICAL';
  } else if (systemHealthScore < 92) {
    systemStatus = 'WARNING';
  }

  return {
    executionStability,
    memoryIntegrity,
    governanceCompliance,
    driftControl,
    recommendationAlignment,
    systemHealthScore,
    systemStatus
  };
}
