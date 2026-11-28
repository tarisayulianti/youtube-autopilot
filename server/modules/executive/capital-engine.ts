import { CapitalAllocationPlan } from './executive-db.js';

export function evaluateCapitalAllocation(): CapitalAllocationPlan {
  return {
    totalCapitalUSD: 2500.00,
    renderingBudgetUSD: 900.00,
    storageBudgetUSD: 200.00,
    aiBudgetUSD: 600.00,
    thumbnailBudgetUSD: 300.00,
    voiceBudgetUSD: 300.00,
    marketingBudgetUSD: 100.00,
    reserveBudgetUSD: 100.00,
    utilizationPercentage: 88.5
  };
}
