import { SimulationResult, SimulationParameters } from './simulation-engine.js';

export interface DigitalTwinViolation {
  violationId: string;
  type: 'IMPOSSIBLE_STATE' | 'BROKEN_ASSUMPTION' | 'INVALID_SCENARIO' | 'GOVERNANCE_VIOLATION' | 'INCONSISTENCY';
  severity: 'CRITICAL' | 'WARNING' | 'NOTICE';
  description: string;
  suggestedCorrection: string;
}

export function auditSimulation(params: SimulationParameters, result: SimulationResult): DigitalTwinViolation[] {
  const violations: DigitalTwinViolation[] = [];

  // NULL-GUARD: nilai simulasi null = baseline belum terukur — cek
  // yang butuh nilai (1 & 4) dilewati; hanya cek berbasis parameter
  // (2 & 3) yang tetap jalan. Tanpa guard, `null < 0` / `null < 70`
  // bernilai true dan memicu violation palsu.
  // 1. Impossible States: Negative Revenue/Costs, negative latency, negative FTE
  if (
    result.simulatedState.revenueMonthlyUSD !== null &&
    result.simulatedState.costsMonthlyUSD !== null &&
    (result.simulatedState.revenueMonthlyUSD < 0 || result.simulatedState.costsMonthlyUSD < 0)
  ) {
    violations.push({
      violationId: 'DT-IMP-01',
      type: 'IMPOSSIBLE_STATE',
      severity: 'CRITICAL',
      description: 'Calculated financial state resulted in negative monthly revenue or cost structures.',
      suggestedCorrection: 'Apply standard floor boundaries or absolute values in simulation projections.'
    });
  }

  // 2. Broken Assumptions: High demand but hiring freeze/reduced capacity
  if (params.demandIncreasePercent > 50 && params.capacityAdjustmentFTE < -1) {
    violations.push({
      violationId: 'DT-ASM-02',
      type: 'BROKEN_ASSUMPTION',
      severity: 'WARNING',
      description: 'Model projects a >50% demand increase alongside active headcount reduction.',
      suggestedCorrection: 'Re-align capacity coefficients or increase simulated operational headcount.'
    });
  }

  // 3. Invalid Scenarios: Budget cuts coupled with latency reductions
  if (params.budgetAdjustmentPercent < -30 && params.latencySpikeMS < -10) {
    violations.push({
      violationId: 'DT-INV-03',
      type: 'INVALID_SCENARIO',
      severity: 'NOTICE',
      description: 'Simulation assumes major infrastructure latency reductions are possible while slashing R&D budgets >30%.',
      suggestedCorrection: 'Add a correlation formula link between system latency performance and platform budgets.'
    });
  }

  // 4. Governance Violations: Extreme governance drop or complete compliance breach
  if (result.simulatedState.governanceScore !== null && result.simulatedState.governanceScore < 70) {
    violations.push({
      violationId: 'DT-GOV-04',
      type: 'GOVERNANCE_VIOLATION',
      severity: 'CRITICAL',
      description: 'Simulated operational profile triggers a compliance alignment crash below the safe 70% threshold.',
      suggestedCorrection: 'Enforce mandatory human-in-the-loop intervention policies or establish safe capital buffers.'
    });
  }

  return violations;
}
