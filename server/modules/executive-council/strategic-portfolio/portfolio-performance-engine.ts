import { StrategicInitiative, PortfolioPerformance } from './portfolio-types';

/**
 * Calculates individual performance statistics for a strategic initiative.
 */
export function calculateInitiativePerformance(strategy: StrategicInitiative): PortfolioPerformance {
  const { strategyId, name, expectedLift, actualLift, budgetWeight } = strategy;

  const variancePct = expectedLift > 0 ? ((actualLift - expectedLift) / expectedLift) * 100 : 0;
  
  // Efficiency Ratio is Actual Lift achieved per unit budget weightallocated, scaled for normalization.
  const efficiencyRatio = budgetWeight > 0 ? (actualLift / budgetWeight) * 10 : 0;

  // Growth Index graded 0-100. Relies on positive lift results and beating expectation variance.
  const baseGrowthScore = Math.min(100, actualLift * 2.5);
  const varianceAdjustment = variancePct > 0 ? Math.min(20, variancePct * 0.5) : Math.max(-30, variancePct * 0.8);
  const growthIndex = Math.min(100, Math.max(0, Math.round(baseGrowthScore + varianceAdjustment)));

  return {
    id: `perf-${strategyId}-${Date.now()}`,
    strategyId,
    strategyName: name,
    variancePct: Math.round(variancePct * 10) / 10,
    efficiencyRatio: Math.round(efficiencyRatio * 10) / 10,
    growthIndex,
    timestamp: Date.now()
  };
}

/**
 * Performs evaluation on all active initiatives.
 */
export function processAllPerformances(strategies: StrategicInitiative[]): PortfolioPerformance[] {
  return strategies
    .filter(s => s.status !== 'RETIRED' && s.status !== 'PAUSED')
    .map(s => calculateInitiativePerformance(s));
}
