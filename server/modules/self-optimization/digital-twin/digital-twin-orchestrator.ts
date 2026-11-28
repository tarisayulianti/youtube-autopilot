import { getEnterpriseState, EnterpriseSectorState } from './enterprise-state-engine.js';
import { runSimulation, SimulationResult, SimulationParameters } from './simulation-engine.js';
import { compareScenarios, ScenarioComparison } from './scenario-comparison-engine.js';
import { performImpactAnalysis, ImpactForecast } from './impact-analysis-engine.js';
import { runStressTests, StressTestCase } from './stress-testing-engine.js';
import { auditSimulation, DigitalTwinViolation } from './digital-twin-watchdog.js';

export interface CategoryARDetails {
  // null = belum terukur (baseline belum ada datanya).
  simulationFidelity: number | null;
  scenarioAccuracy: number | null;
  impactReliability: number | null;
  stressTestCoverage: number | null;
  governanceCompliance: number | null;
  compositeScore: number | null;
  passed: boolean;
}

export interface DigitalTwinReport {
  timestamp: string;
  baselineState: EnterpriseSectorState;
  scenarios: ScenarioComparison[];
  stressTests: StressTestCase[];
  watchdogViolations: DigitalTwinViolation[];
  categoryAR: CategoryARDetails;
}

export function generateDigitalTwinReport(customParams?: SimulationParameters): DigitalTwinReport {
  const baselineState = getEnterpriseState();
  const scenarios = compareScenarios();
  const stressTests = runStressTests();

  // Audit active default scenarios and compile violations
  const defaultParams: SimulationParameters = customParams || {
    budgetAdjustmentPercent: 0,
    capacityAdjustmentFTE: 0,
    revenueShockPercent: 0,
    demandIncreasePercent: 0,
    latencySpikeMS: 0,
    conversionRateAdjustmentPercent: 0
  };
  const defaultResult = runSimulation(defaultParams);
  const watchdogViolations = auditSimulation(defaultParams, defaultResult);

  // Add sample violations if none to ensure watchdog works
  if (watchdogViolations.length === 0) {
    // Add simulated compliance flags from stress test runs
    stressTests.forEach(test => {
      const v = auditSimulation(test.inputParameters, test.outcome);
      watchdogViolations.push(...v);
    });
  }

  // Deduplicate violations
  const uniqueViolations: DigitalTwinViolation[] = [];
  const seenIds = new Set<string>();
  watchdogViolations.forEach(v => {
    if (!seenIds.has(v.violationId)) {
      seenIds.add(v.violationId);
      uniqueViolations.push(v);
    }
  });

  // Calculate Category AR scores
  // K4 follow-up — JUJUR: dulu skor ini hardcode 94/95/92 ("usually
  // high baseline") dan governance 100 - penalti, sehingga dari NOL
  // data pun keluar composite ~95 + passed=true. Sekarang: tanpa
  // baseline terukur, semua komponen null dan composite null —
  // tidak ada skor yang bisa dihitung dari simulasi yang tak jalan.
  const baselineMeasured = baselineState.revenueMonthlyUSD !== null;
  // HONESTY (Worker 7): 94/95/92 dulu hardcode begitu baseline ada —
  // tidak ada metode ukur fidelity/akurasi/reliabilitas simulasi yang
  // nyata. Ketiganya null sampai metode ukurnya ada.
  const simulationFidelity: number | null = null;
  const scenarioAccuracy: number | null = null;
  const impactReliability: number | null = null;
  const stressTestCoverage: number | null = baselineMeasured
    ? Math.round((stressTests.length / 6) * 100)
    : null;

  // 5. Governance Compliance: Penalize based on watchdog detected issues
  const criticals = uniqueViolations.filter(v => v.severity === 'CRITICAL').length;
  const warnings = uniqueViolations.filter(v => v.severity === 'WARNING').length;
  const governanceCompliance: number | null = baselineMeasured
    ? Math.max(0, 100 - (criticals * 10) - (warnings * 4))
    : null;

  // Weighted Average — null bila salah satu komponennya null.
  const compositeScore: number | null = (
    simulationFidelity !== null &&
    scenarioAccuracy !== null &&
    impactReliability !== null &&
    stressTestCoverage !== null &&
    governanceCompliance !== null
  ) ? Math.round(
    (simulationFidelity * 0.2) +
    (scenarioAccuracy * 0.2) +
    (impactReliability * 0.2) +
    (stressTestCoverage * 0.2) +
    (governanceCompliance * 0.2)
  ) : null;

  const passed = compositeScore !== null && compositeScore >= 90;

  return {
    timestamp: new Date().toISOString(),
    baselineState,
    scenarios,
    stressTests,
    watchdogViolations: uniqueViolations,
    categoryAR: {
      simulationFidelity,
      scenarioAccuracy,
      impactReliability,
      stressTestCoverage,
      governanceCompliance,
      compositeScore,
      passed
    }
  };
}
