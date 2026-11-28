import { ROIMetric } from './strategy-db.js';

export function calculateROIMetrics(): ROIMetric[] {
  const metrics: ROIMetric[] = [
    {
      category: 'Series',
      name: 'AI Agent Architecture Blueprint',
      format: 'Long-form',
      renderCostUSD: 45.00,
      productionCostUSD: 120.00,
      totalCostUSD: 165.00,
      revenueUSD: 2850.00,
      profitUSD: 2685.00,
      roiPercentage: 1627.3,
      profitMarginPercentage: 94.2,
      recommendation: 'Scale immediately; double episode frequency.'
    },
    {
      category: 'Format',
      name: 'AI Tool Quick Hacks (60s)',
      format: 'Shorts',
      renderCostUSD: 8.00,
      productionCostUSD: 15.00,
      totalCostUSD: 23.00,
      revenueUSD: 280.00,
      profitUSD: 257.00,
      roiPercentage: 1117.4,
      profitMarginPercentage: 91.8,
      recommendation: 'High volume short-form funnel drive.'
    },
    {
      category: 'Niche',
      name: 'B2B Enterprise SaaS Deep Dives',
      format: 'Long-form',
      renderCostUSD: 80.00,
      productionCostUSD: 250.00,
      totalCostUSD: 330.00,
      revenueUSD: 4800.00,
      profitUSD: 4470.00,
      roiPercentage: 1354.5,
      profitMarginPercentage: 93.1,
      recommendation: 'Expand sponsor pitch deck; premium audience.'
    },
    {
      category: 'Series',
      name: 'Legacy Hardware Reviews',
      format: 'Long-form',
      renderCostUSD: 60.00,
      productionCostUSD: 180.00,
      totalCostUSD: 240.00,
      revenueUSD: 210.00,
      profitUSD: -30.00,
      roiPercentage: -12.5,
      profitMarginPercentage: -14.3,
      recommendation: 'Terminate series; negative profit margin.'
    }
  ];

  return metrics;
}
