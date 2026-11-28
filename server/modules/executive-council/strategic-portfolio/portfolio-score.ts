import { StrategicInitiative, PortfolioScore, PortfolioRisk, PortfolioPerformance, PortfolioAllocation } from './portfolio-types';

/**
 * Calculates unified portfolio governance metrics and a master Portfolio Governance Score (0-100).
 */
export function calculatePortfolioScores(
  initiatives: StrategicInitiative[],
  allocations: PortfolioAllocation[],
  risks: PortfolioRisk,
  performances: PortfolioPerformance[]
): PortfolioScore {
  const activeKeys = initiatives.filter(i => i.status !== 'RETIRED' && i.status !== 'PAUSED');

  // 1. Allocation Accuracy: How closely active allocation weights match suggested ratios
  let allocationAccuracySum = 0;
  activeKeys.forEach(init => {
    const alloc = allocations.find(a => a.strategyId === init.strategyId);
    if (alloc) {
      const diff = Math.abs(alloc.currentBudgetWeight - alloc.recommendedBudgetWeight);
      // Accuracy is 100 - error delta
      allocationAccuracySum += Math.max(0, 100 - diff * 3);
    } else {
      allocationAccuracySum += 100;
    }
  });
  const allocationAccuracy = activeKeys.length > 0 
    ? Math.round(allocationAccuracySum / activeKeys.length) 
    : 100;

  // 2. Diversification Index
  const diversificationIndex = risks.diversificationScore;

  // 3. Risk Management Containment Score: How well high-risk assets are kept in check
  // Initiatives with riskScore > 5 and budget weight > 20 are flagged as safety gaps.
  let riskIncidents = 0;
  activeKeys.forEach(init => {
    if (init.riskScore > 5 && init.budgetWeight > 20) {
      riskIncidents++;
    }
  });
  const riskManagement = Math.max(0, 100 - riskIncidents * 20);

  // 4. Strategy Success Rate - percentage of items achieving real lift >= expected lift
  let successCount = 0;
  const evaluatedSpecs = initiatives.filter(i => i.status !== 'RETIRED');
  evaluatedSpecs.forEach(init => {
    if (init.actualLift >= init.expectedLift) {
      successCount++;
    }
  });
  const strategySuccessRate = evaluatedSpecs.length > 0 
    ? Math.round((successCount / evaluatedSpecs.length) * 100) 
    : 100;

  // 5. Portfolio Health - Weighted health index
  // Proportional balance of positive lifts, low concentration, and low risk
  const growthFactor = performances.length > 0
    ? performances.reduce((sum, p) => sum + p.growthIndex, 0) / performances.length
    : 80;
  
  const portfolioHealth = Math.min(100, Math.round(
    growthFactor * 0.35 +
    (100 - risks.portfolioRiskIndex) * 0.35 +
    diversificationIndex * 0.30
  ));

  // 6. Unified Portfolio Governance Score (0-100)
  const scoreRaw = (
    allocationAccuracy * 0.20 +
    portfolioHealth * 0.30 +
    riskManagement * 0.20 +
    diversificationIndex * 0.15 +
    strategySuccessRate * 0.15
  );
  
  const overallGovernanceScore = Math.min(100, Math.max(0, Math.round(scoreRaw)));

  return {
    id: `score-${Date.now()}`,
    allocationAccuracy,
    portfolioHealth,
    riskManagement,
    diversificationIndex,
    strategySuccessRate,
    overallGovernanceScore,
    timestamp: Date.now()
  };
}
