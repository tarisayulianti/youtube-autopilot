import { getResourcePools, getCompetingInitiatives, CompetingInitiative } from './resource-registry-engine.js';

export type AllocationPolicy = 'MAX_ROI' | 'BALANCED_RISK' | 'CONSERVATIVE_LEAN' | 'AGGRESSIVE_GROWTH';

export interface SimulatedAllocation {
  initiativeId: string;
  name: string;
  allocatedBudget: number;
  allocatedEngineeringFTE: number;
  allocatedOperationalFTE: number;
  unmetBudgetDemand: number;
  status: 'FULL_FUNDING' | 'PARTIAL_FUNDING' | 'UNFUNDED' | 'DEFERRED';
  simulatedROIYield: number; // calculated projected yield
}

export interface SimulationResult {
  policy: AllocationPolicy;
  totalBudgetAllocated: number;
  totalEngineeringFTEAllocated: number;
  totalOperationalFTEAllocated: number;
  budgetUtilizationPercentage: number;
  engineeringUtilizationPercentage: number;
  operationalUtilizationPercentage: number;
  projectedPortfolioROI: number; // weighted portfolio value yield
  allocations: SimulatedAllocation[];
}

export function simulateResourceAllocation(policy: AllocationPolicy): SimulationResult {
  const pools = getResourcePools();
  const initiatives = getCompetingInitiatives();

  const maxBudget = pools.find(p => p.type === 'BUDGET')?.totalCapacity || 500000;
  const maxEng = pools.find(p => p.type === 'ENGINEERING_FTE')?.totalCapacity || 12.0;
  const maxOps = pools.find(p => p.type === 'OPERATIONAL_FTE')?.totalCapacity || 8.0;

  let sortedInitiatives = [...initiatives];

  // 1. Sort/Filter based on chosen organizational policy
  if (policy === 'MAX_ROI') {
    // Sort strictly by raw return on investment score
    sortedInitiatives.sort((a, b) => b.roiScore - a.roiScore);
  } else if (policy === 'BALANCED_RISK') {
    // Sort by risk-adjusted efficiency score: roiScore * (1 - riskFactor)
    sortedInitiatives.sort((a, b) => {
      const scoreA = a.roiScore * (1 - a.riskFactor);
      const scoreB = b.roiScore * (1 - b.riskFactor);
      return scoreB - scoreA;
    });
  } else if (policy === 'CONSERVATIVE_LEAN') {
    // Exclude high-risk initiatives (> 0.35) and sort by safety
    sortedInitiatives = sortedInitiatives.filter(i => i.riskFactor <= 0.35);
    sortedInitiatives.sort((a, b) => a.riskFactor - b.riskFactor);
  } else if (policy === 'AGGRESSIVE_GROWTH') {
    // Prioritize maximum raw potential, even with higher risk thresholds
    sortedInitiatives.sort((a, b) => b.roiScore - a.roiScore);
  }

  let remainingBudget = maxBudget;
  let remainingEng = maxEng;
  let remainingOps = maxOps;

  const allocations: SimulatedAllocation[] = [];

  sortedInitiatives.forEach(init => {
    let budgetToAllocate = 0;
    let engToAllocate = 0;
    let opsToAllocate = 0;
    let status: 'FULL_FUNDING' | 'PARTIAL_FUNDING' | 'UNFUNDED' | 'DEFERRED' = 'UNFUNDED';

    if (policy === 'CONSERVATIVE_LEAN') {
      // Conservative cap: allocates at most 80% of any single initiative's request
      const targetBudget = init.requestedBudget * 0.8;
      const targetEng = init.requestedEngineeringFTE * 0.8;
      const targetOps = init.requestedOperationalFTE * 0.8;

      if (remainingBudget >= targetBudget && remainingEng >= targetEng && remainingOps >= targetOps) {
        budgetToAllocate = targetBudget;
        engToAllocate = targetEng;
        opsToAllocate = targetOps;
        status = 'PARTIAL_FUNDING';
        remainingBudget -= targetBudget;
        remainingEng -= targetEng;
        remainingOps -= targetOps;
      } else {
        status = 'DEFERRED';
      }
    } else {
      // Standard greedy allocation
      if (remainingBudget >= init.requestedBudget && remainingEng >= init.requestedEngineeringFTE && remainingOps >= init.requestedOperationalFTE) {
        budgetToAllocate = init.requestedBudget;
        engToAllocate = init.requestedEngineeringFTE;
        opsToAllocate = init.requestedOperationalFTE;
        status = 'FULL_FUNDING';
        remainingBudget -= init.requestedBudget;
        remainingEng -= init.requestedEngineeringFTE;
        remainingOps -= init.requestedOperationalFTE;
      } else if (remainingBudget > 20000 && remainingEng > 0.5 && remainingOps > 0.5) {
        // Offer partial fallback funding
        budgetToAllocate = Math.min(init.requestedBudget, remainingBudget);
        engToAllocate = Math.min(init.requestedEngineeringFTE, remainingEng);
        opsToAllocate = Math.min(init.requestedOperationalFTE, remainingOps);
        status = 'PARTIAL_FUNDING';
        remainingBudget -= budgetToAllocate;
        remainingEng -= engToAllocate;
        remainingOps -= opsToAllocate;
      } else {
        status = 'DEFERRED';
      }
    }

    // Projected Yield = allocated ratio * roiScore * (1 - risk modifier)
    const requestRatio = init.requestedBudget > 0 ? budgetToAllocate / init.requestedBudget : 1.0;
    const simulatedROIYield = parseFloat((requestRatio * init.roiScore * (1 - (init.riskFactor * 0.2))).toFixed(1));

    allocations.push({
      initiativeId: init.initiativeId,
      name: init.name,
      allocatedBudget: parseFloat(budgetToAllocate.toFixed(0)),
      allocatedEngineeringFTE: parseFloat(engToAllocate.toFixed(1)),
      allocatedOperationalFTE: parseFloat(opsToAllocate.toFixed(1)),
      unmetBudgetDemand: init.requestedBudget - budgetToAllocate,
      status,
      simulatedROIYield
    });
  });

  const totalBudgetAllocated = maxBudget - remainingBudget;
  const totalEngineeringFTEAllocated = parseFloat((maxEng - remainingEng).toFixed(1));
  const totalOperationalFTEAllocated = parseFloat((maxOps - remainingOps).toFixed(1));

  const budgetUtilizationPercentage = parseFloat(((totalBudgetAllocated / maxBudget) * 100).toFixed(1));
  const engineeringUtilizationPercentage = parseFloat(((totalEngineeringFTEAllocated / maxEng) * 100).toFixed(1));
  const operationalUtilizationPercentage = parseFloat(((totalOperationalFTEAllocated / maxOps) * 100).toFixed(1));

  // Portfolio ROI calculated as the cumulative yields
  const projectedPortfolioROI = parseFloat(allocations.reduce((sum, a) => sum + a.simulatedROIYield, 0).toFixed(1));

  return {
    policy,
    totalBudgetAllocated,
    totalEngineeringFTEAllocated,
    totalOperationalFTEAllocated,
    budgetUtilizationPercentage,
    engineeringUtilizationPercentage,
    operationalUtilizationPercentage,
    projectedPortfolioROI,
    allocations
  };
}
