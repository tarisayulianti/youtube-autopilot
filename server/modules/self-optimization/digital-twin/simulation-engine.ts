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
  netMarginChangeUSD: number;
  unmetCapacityFTE: number;
  governanceImpactScore: number; // 0 - 100
  infrastructureHealthScore: number; // 0 - 100
}

export function runSimulation(params: SimulationParameters): SimulationResult {
  const current = getEnterpriseState();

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
