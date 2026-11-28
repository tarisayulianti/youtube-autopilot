import { PortfolioAllocation, StrategicInitiative } from './portfolio-types';

/**
 * Priority Allocation Engine
 * Dynamically distributes budget weight percentages across all non-retired, non-paused strategic initiatives,
 * based on their proportional allocation values.
 */
export function optimizeBudgetDistribution(
  allocations: PortfolioAllocation[],
  initiatives: StrategicInitiative[]
): PortfolioAllocation[] {
  const activeInitiatives = initiatives.filter(i => i.status !== 'RETIRED' && i.status !== 'PAUSED');
  
  if (activeInitiatives.length === 0) {
    // If no active initiatives, then all allocations are retired/paused (set budget recommended to 0)
    return allocations.map(a => ({
      ...a,
      recommendedBudgetWeight: 0,
      direction: 'TERMINATE',
      recommendationReason: "No active operations registered. Completely shut down resource pools."
    }));
  }

  // Get matching allocations for active ones
  const activeAllocations = allocations.filter(a => {
    const init = initiatives.find(i => i.strategyId === a.strategyId);
    return init && init.status !== 'RETIRED' && init.status !== 'PAUSED';
  });

  // Calculate sum of allocationScore
  const totalAllocationScore = activeAllocations.reduce((sum, a) => sum + Math.max(1, a.allocationScore), 0);

  // Redraw budget weights proportionally
  const optimizedAllocations = allocations.map((alloc): PortfolioAllocation => {
    const init = initiatives.find(i => i.strategyId === alloc.strategyId);
    
    if (!init || init.status === 'RETIRED' || init.status === 'PAUSED') {
      return {
        ...alloc,
        recommendedBudgetWeight: 0,
        direction: (init?.status === 'RETIRED' ? 'TERMINATE' : 'REDUCE') as 'TERMINATE' | 'REDUCE',
        recommendationReason: init?.status === 'RETIRED' 
          ? "Strategy is retired. Fully deallocated." 
          : "Strategy is paused. Suspend active budget allocation."
      };
    }

    // Allocate budget weight based on percentage of allocation score
    const share = alloc.allocationScore / Math.max(1, totalAllocationScore);
    const recommendedBudgetWeight = Math.round(share * 100);

    // Calculate dynamic recommendation adjustments
    const diff = recommendedBudgetWeight - alloc.currentBudgetWeight;
    let direction: 'INCREASE' | 'MAINTAIN' | 'REDUCE' | 'TERMINATE' = alloc.direction;
    let recommendationReason = alloc.recommendationReason;

    if (diff > 5) {
      direction = 'INCREASE';
      recommendationReason = `Proportional score model recommends increasing budget weight from ${alloc.currentBudgetWeight}% to ${recommendedBudgetWeight}%.`;
    } else if (diff < -5) {
      direction = 'REDUCE';
      recommendationReason = `System optimization model recommends scaling down budget weight from ${alloc.currentBudgetWeight}% to ${recommendedBudgetWeight}%.`;
    } else {
      direction = 'MAINTAIN';
      recommendationReason = `Budget weight at ${alloc.currentBudgetWeight}% matches target efficiency bounds. Maintain.`;
    }

    return {
      ...alloc,
      recommendedBudgetWeight,
      direction,
      recommendationReason
    };
  });

  // Handle rounding errors to ensure sum equals exactly 100
  const activeOptimized = optimizedAllocations.filter(a => {
    const init = initiatives.find(i => i.strategyId === a.strategyId);
    return init && init.status !== 'RETIRED' && init.status !== 'PAUSED';
  });

  const sumOfOptimized = activeOptimized.reduce((sum, a) => sum + a.recommendedBudgetWeight, 0);
  const roundingError = 100 - sumOfOptimized;

  if (roundingError !== 0 && activeOptimized.length > 0) {
    // Distribute rounding error to the highest scored allocation
    const highestScored = activeOptimized.reduce((prev, current) => {
      return (prev.allocationScore > current.allocationScore) ? prev : current;
    });

    const index = optimizedAllocations.findIndex(a => a.strategyId === highestScored.strategyId);
    if (index > -1) {
      optimizedAllocations[index].recommendedBudgetWeight = Math.max(0, optimizedAllocations[index].recommendedBudgetWeight + roundingError);
    }
  }

  return optimizedAllocations;
}
