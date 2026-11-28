import { StrategicInitiative, PortfolioAllocation } from './portfolio-types';

/**
 * Calculates allocationScore and action recommends according to the master algorithm:
 *   rawScore = (expectedLift * confidence * strategicAlignment) / riskScore
 * We scale/normalize rawScore to a 0-100 index:
 *   allocationScore = (rawScore / 1000) (capped at 100)
 */
export function calculateInitiativeAllocation(strategy: StrategicInitiative): PortfolioAllocation {
  const { strategyId, name, expectedLift, confidence, strategicAlignment, riskScore, budgetWeight } = strategy;
  
  // Literal mathematical formula requested
  const rawScore = (expectedLift * confidence * strategicAlignment) / Math.max(1, riskScore);
  
  // Standardized allocation index scored 0-100 for proper representation
  const allocationScore = Math.min(100, Math.round((rawScore / 1000) * 10) / 10);

  let direction: PortfolioAllocation['direction'] = 'MAINTAIN';
  let recommendationReason = "";

  if (strategy.status === 'RETIRED') {
    direction = 'TERMINATE';
    recommendationReason = "Strategy is officially retired. Deallocate all resource weights.";
  } else if (allocationScore >= 65) {
    direction = 'INCREASE';
    recommendationReason = `Exceptional efficiency with high alignment (${strategicAlignment}%) and low risk. Highly recommended to scale.`;
  } else if (allocationScore >= 40) {
    direction = 'MAINTAIN';
    recommendationReason = "Stable, mid-tier delivery index. Maintain current resource allocation levels.";
  } else if (allocationScore >= 15) {
    direction = 'REDUCE';
    recommendationReason = `Elevated risk index (${riskScore}/10) relative to performance lift. Reduce funding weights.`;
  } else {
    direction = 'TERMINATE';
    recommendationReason = "Severe underperformance and high risk score. Recommend complete deallocation.";
  }

  return {
    id: `alloc-${strategyId}-${Date.now()}`,
    strategyId,
    strategyName: name,
    allocationScore,
    currentBudgetWeight: budgetWeight,
    recommendedBudgetWeight: budgetWeight, // Will be solved and adjusted by priority-allocation-engine
    direction,
    recommendationReason,
    timestamp: Date.now()
  };
}

/**
 * Perform initial asset allocation calculations on a list of strategies.
 */
export function processAllAllocations(strategies: StrategicInitiative[]): PortfolioAllocation[] {
  return strategies.map(s => calculateInitiativeAllocation(s));
}
