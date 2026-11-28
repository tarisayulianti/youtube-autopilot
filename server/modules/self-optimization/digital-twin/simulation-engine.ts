import { EnterpriseSectorState, getEnterpriseState } from './enterprise-state-engine.js';

export interface SimulationParameters {
  budgetAdjustmentPercent: number; // e.g. -10, +15
  capacityAdjustmentFTE: number; // e.g. +2, -1
  revenueShockPercent: number; // e.g. -20, +30
  demandIncreasePercent: number; // e.g. +40
  latencySpikeMS: number; // e.g. +100
  conversionRateAdjustmentPercent: number; // e.g. -0.5, +1.2
}

export interface SimulationResult {
  parameters: SimulationParameters;
  simulatedState: EnterpriseSectorState;
  // null = baseline belum terukur, simulasi tidak dapat dihitung.
  netMarginChangeUSD: number | null;
  unmetCapacityFTE: number | null;
  governanceImpactScore: number | null; // 0 - 100
  infrastructureHealthScore: number | null; // 0 - 100
}

export function runSimulation(params: SimulationParameters): SimulationResult {
  const current = getEnterpriseState();

  // NULL-GUARD: tanpa baseline terukur, tidak ada simulasi yang bisa
  // dihitung — kembalikan semua null (bukan NaN dari aritmetika null,
  // bukan 0). Semua field baseline harus terukur; baseline datang dari
  // satu sumber, jadi satu field null = seluruh baseline belum terukur.
  const baselineMeasured =
    current.revenueMonthlyUSD !== null &&
    current.costsMonthlyUSD !== null &&
    current.operationalFTEAllocated !== null &&
    current.operationalFTEMax !== null &&
    current.engineeringFTEAllocated !== null &&
    current.engineeringFTEMax !== null &&
    current.marketingFTEAllocated !== null &&
    current.marketingFTEMax !== null &&
    current.financeFTEAllocated !== null &&
    current.financeFTEMax !== null &&
    current.governanceScore !== null &&
    current.infrastructureLatencyMS !== null &&
    current.conversionRatePercent !== null;
  if (!baselineMeasured) {
    return {
      parameters: params,
      simulatedState: {
        revenueMonthlyUSD: null,
        costsMonthlyUSD: null,
        operationalFTEAllocated: null,
        operationalFTEMax: null,
        engineeringFTEAllocated: null,
        engineeringFTEMax: null,
        marketingFTEAllocated: null,
        marketingFTEMax: null,
        financeFTEAllocated: null,
        financeFTEMax: null,
        governanceScore: null,
        infrastructureLatencyMS: null,
        conversionRatePercent: null
      },
      netMarginChangeUSD: null,
      unmetCapacityFTE: null,
      governanceImpactScore: null,
      infrastructureHealthScore: null
    };
  }

  // Apply shocks and parameters
  const budgetMultiplier = 1 + (params.budgetAdjustmentPercent / 100);
  const revenueShockMultiplier = 1 + (params.revenueShockPercent / 100);
  const demandMultiplier = 1 + (params.demandIncreasePercent / 100);

  // Simulated State Calculations
  const simulatedRevenue = Math.max(0, current.revenueMonthlyUSD * revenueShockMultiplier * demandMultiplier);
  const simulatedCosts = Math.max(0, current.costsMonthlyUSD * budgetMultiplier);

  // Capacity adjust
  const simulatedOperationalFTE = Math.max(0, Math.min(current.operationalFTEMax, current.operationalFTEAllocated + params.capacityAdjustmentFTE));
  const simulatedEngineeringFTE = Math.max(0, Math.min(current.engineeringFTEMax, current.engineeringFTEAllocated + params.capacityAdjustmentFTE));

  // Latency & conversion changes
  const simulatedLatency = Math.max(10, current.infrastructureLatencyMS + params.latencySpikeMS);
  const simulatedConversion = Math.max(0.1, current.conversionRatePercent + params.conversionRateAdjustmentPercent);

  const netMarginChangeUSD = (simulatedRevenue - simulatedCosts) - (current.revenueMonthlyUSD - current.costsMonthlyUSD);

  // Unmet capacity: if demand multiplier is high, we need more FTEs
  const requiredFTE = (current.operationalFTEAllocated + current.engineeringFTEAllocated) * demandMultiplier;
  const allocatedFTE = simulatedOperationalFTE + simulatedEngineeringFTE;
  const unmetCapacityFTE = Math.max(0, requiredFTE - allocatedFTE);

  // Governance impact based on budget shocks or staffing capacity
  let governanceImpactScore = current.governanceScore;
  if (params.budgetAdjustmentPercent < -20) {
    governanceImpactScore -= 15; // budget cuts decrease governance
  }
  if (unmetCapacityFTE > 3) {
    governanceImpactScore -= 10; // high workload strain degrades alignment
  }
  governanceImpactScore = Math.max(0, Math.min(100, governanceImpactScore));

  // Infrastructure health drops with latency spikes
  let infraHealth = 100;
  if (simulatedLatency > 200) {
    infraHealth -= 20;
  }
  if (simulatedLatency > 500) {
    infraHealth -= 30;
  }
  infraHealth = Math.max(0, infraHealth);

  return {
    parameters: params,
    simulatedState: {
      revenueMonthlyUSD: Math.round(simulatedRevenue),
      costsMonthlyUSD: Math.round(simulatedCosts),
      operationalFTEAllocated: simulatedOperationalFTE,
      operationalFTEMax: current.operationalFTEMax,
      engineeringFTEAllocated: simulatedEngineeringFTE,
      engineeringFTEMax: current.engineeringFTEMax,
      marketingFTEAllocated: current.marketingFTEAllocated,
      marketingFTEMax: current.marketingFTEMax,
      financeFTEAllocated: current.financeFTEAllocated,
      financeFTEMax: current.financeFTEMax,
      governanceScore: governanceImpactScore,
      infrastructureLatencyMS: simulatedLatency,
      conversionRatePercent: Number(simulatedConversion.toFixed(2))
    },
    netMarginChangeUSD: Math.round(netMarginChangeUSD),
    unmetCapacityFTE: Number(unmetCapacityFTE.toFixed(1)),
    governanceImpactScore,
    infrastructureHealthScore: infraHealth
  };
}
