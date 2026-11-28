import { getExperimentDB } from '../experiment-db.js';

export interface PortfolioAuditResult {
  concentrationRisk: 'Low' | 'Medium' | 'High';
  diversificationScore: number; // 0 - 100
  totalBudgetAllocated: number;
  score: number;
  details: string[];
}

export function auditPortfolioCompliance(): PortfolioAuditResult {
  const db = getExperimentDB();
  const details: string[] = [];
  
  // Rule 1: Budget allocation concentrations
  const runningExps = db.experiments.filter(e => e.status === 'Running');
  const totalBudgetRunning = runningExps.reduce((acc, e) => acc + e.budgetLimit, 0);

  // Group by target metric to check diversification
  const metricCount: Record<string, number> = {};
  runningExps.forEach(exp => {
    metricCount[exp.targetMetric] = (metricCount[exp.targetMetric] || 0) + 1;
  });

  let maxMetricCount = 0;
  let totalRunning = runningExps.length;
  Object.keys(metricCount).forEach(k => {
    if (metricCount[k] > maxMetricCount) {
      maxMetricCount = metricCount[k];
    }
  });

  const ratio = totalRunning > 0 ? maxMetricCount / totalRunning : 0;
  let concentrationRisk: 'Low' | 'Medium' | 'High' = 'Low';
  let score = 100;

  if (ratio > 0.7 && totalRunning >= 3) {
    concentrationRisk = 'High';
    score -= 30;
    details.push(`Portfolio Concentration: Over ${Math.round(ratio * 100)}% of running experiments target a single metric. Action needed to diversify.`);
  } else if (ratio > 0.4 && totalRunning >= 2) {
    concentrationRisk = 'Medium';
    score -= 15;
    details.push(`Portfolio Concentration: Metric focus is slightly concentrated is single category slot.`);
  }

  // Check cumulative risk budgets
  if (totalBudgetRunning > 2500) {
    score -= 20;
    details.push(`Portfolio Risk Warning: Running budget total ($${totalBudgetRunning}) exceeds recommended concurrent threshold limit ($2500).`);
  }

  const diversificationScore = totalRunning === 0 ? 100 : Math.round(100 * (1 - ratio + (1 / Math.max(1, Object.keys(metricCount).length))));

  if (score === 100) {
    details.push("Portfolio risk and metric diversification allocations are highly optimal.");
  }

  return {
    concentrationRisk,
    diversificationScore: Math.min(100, diversificationScore),
    totalBudgetAllocated: totalBudgetRunning,
    score: Math.max(0, score),
    details
  };
}
