import { ExpenseHistoryRecord, saveExpenseRecord } from './business-db.js';

export interface DetailedCostAnalysis extends ExpenseHistoryRecord {
  estimatedFutureCostUSD: number;
}

export function calculateCostMetrics(): DetailedCostAnalysis {
  const period = new Date().toISOString().substring(0, 7);
  const costData: DetailedCostAnalysis = {
    period,
    timestamp: new Date().toISOString(),
    aiTokenCostUSD: 180.00,
    renderCostUSD: 240.00,
    storageCostUSD: 45.00,
    bandwidthCostUSD: 30.00,
    voiceCostUSD: 60.00,
    thumbnailCostUSD: 50.00,
    subtitleCostUSD: 25.00,
    gpuCostUSD: 120.00,
    cloudCostUSD: 35.00,
    apiCostUSD: 15.00,
    totalExpenseUSD: 800.00,
    costPerVideoUSD: 66.67,
    costPerViewUSD: 0.00064,
    costPerSubscriberUSD: 0.055,
    estimatedFutureCostUSD: 920.00
  };

  saveExpenseRecord(costData);
  return costData;
}
