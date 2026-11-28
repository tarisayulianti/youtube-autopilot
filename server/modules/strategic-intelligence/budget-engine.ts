import { BudgetAllocationPlan } from './strategy-db.js';

export function calculateBudgetAllocation(): BudgetAllocationPlan {
  return {
    period: 'CURRENT_MONTH',
    totalBudgetUSD: 1250.00,
    renderingBudgetUSD: 450.00,
    publishingBudgetUSD: 100.00,
    aiGenerationBudgetUSD: 300.00,
    thumbnailBudgetUSD: 150.00,
    voiceBudgetUSD: 150.00,
    storageBudgetUSD: 100.00,
    recommendation: 'INCREASE',
    notes: 'Reallocate +$200 from storage optimization directly to AI Generation & Rendering pipelines to capture high RPM seasonal opportunities.'
  };
}
