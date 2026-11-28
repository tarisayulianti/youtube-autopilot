import { getPortfolioDB, savePortfolioDB } from './portfolio-db';
import { processAllAllocations } from './allocation-engine';
import { optimizeBudgetDistribution } from './priority-allocation-engine';
import { calculatePortfolioRisk } from './portfolio-risk-engine';
import { processAllPerformances } from './portfolio-performance-engine';
import { calculatePortfolioScores } from './portfolio-score';

/**
 * Main Portfolio Governance Orchestrator
 * Performs full evaluation pipeline: allocations -> prioritization -> risk evaluation -> performances -> final score tracking.
 */
export function runPortfolioEvaluationPipeline() {
  const db = getPortfolioDB();
  const initiatives = db.strategic_portfolios;

  // 1. Process Capital Allocations
  const rawAllocations = processAllAllocations(initiatives);

  // 2. Resolve Priorities & Optimize Budget weights
  const optimizedAllocations = optimizeBudgetDistribution(rawAllocations, initiatives);

  // 3. Calculate Risks
  const risks = calculatePortfolioRisk(initiatives);

  // 4. Calculate Performances
  const performances = processAllPerformances(initiatives);

  // 5. Compute Consolidated Portfolio Scores
  const score = calculatePortfolioScores(initiatives, optimizedAllocations, risks, performances);

  // Persist updated records
  db.portfolio_allocations = optimizedAllocations;
  db.portfolio_risks = [risks, ...db.portfolio_risks].slice(0, 50);
  db.portfolio_performance = performances;
  db.portfolio_scores = [score, ...db.portfolio_scores].slice(0, 50);

  savePortfolioDB(db);

  return {
    initiatives,
    allocations: optimizedAllocations,
    risk: risks,
    performances,
    score
  };
}

/**
 * Sync active initiative weights when budget changes are saved.
 */
export function syncEnforcedWeights(weightedAdjustments: Record<string, number>): void {
  const db = getPortfolioDB();
  db.strategic_portfolios = db.strategic_portfolios.map(strategy => {
    if (strategy.strategyId in weightedAdjustments) {
      return {
        ...strategy,
        budgetWeight: weightedAdjustments[strategy.strategyId],
        updatedAt: Date.now()
      };
    }
    return strategy;
  });
  savePortfolioDB(db);
  
  // Re-run the evaluation once weights are explicitly changed
  runPortfolioEvaluationPipeline();
}
