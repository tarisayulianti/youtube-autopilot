import { auditAutonomyReadiness } from "./autonomy-readiness-audit.js";

export function calculateSystemHealth(dataFlowScore: number): {
  overallHealth: number | null;
  integration: number | null;
  coverage: number | null;
  certification: number | null;
  governance: number | null;
  dataFlow: number;
} {
  const readiness = auditAutonomyReadiness();

  const integration = readiness.integrationCompleteness;
  const coverage = readiness.operationalCoverage;
  const certification = readiness.certificationIntegrity;
  const governance = readiness.governanceConsistency;
  const dataFlow = dataFlowScore;

  // HONESTY (Worker 7): bila ada satu dimensi belum terukur (null),
  // overall tidak bisa dihitung — null, bukan rata-rata dari karangan.
  const overallHealth =
    integration !== null && coverage !== null && certification !== null && governance !== null
      ? Math.round(
          (integration + coverage + certification + governance + dataFlow) / 5
        )
      : null;

  return {
    overallHealth,
    integration,
    coverage,
    certification,
    governance,
    dataFlow
  };
}
