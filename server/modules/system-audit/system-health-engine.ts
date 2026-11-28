import { auditAutonomyReadiness } from "./autonomy-readiness-audit.js";

export function calculateSystemHealth(dataFlowScore: number): {
  overallHealth: number;
  integration: number;
  coverage: number;
  certification: number;
  governance: number;
  dataFlow: number;
} {
  const readiness = auditAutonomyReadiness();

  const integration = readiness.integrationCompleteness;
  const coverage = readiness.operationalCoverage;
  const certification = readiness.certificationIntegrity;
  const governance = readiness.governanceConsistency;
  const dataFlow = dataFlowScore;

  // Exact normalized formula specified by the user's mathematical requirements:
  const overallHealth = Math.round(
    (integration + coverage + certification + governance + dataFlow) / 5
  );

  return {
    overallHealth,
    integration,
    coverage,
    certification,
    governance,
    dataFlow
  };
}
