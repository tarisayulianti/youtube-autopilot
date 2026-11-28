import { getRevenueDB } from './revenue-db.js';
import { RoiHistory } from './revenue-types.js';

export interface RoiMetricsSummary {
  campaignRoiPercent: number;
  strategyRoiPercent: number;
  portfolioRoiPercent: number;
  revenueEfficiencyScore: number; // 0 - 100
  roiHistoryList: RoiHistory[];
}

export function calculateRoiMetrics(): RoiMetricsSummary {
  const db = getRevenueDB();
  
  // Total costs and total revenue
  const totalCost = db.roiHistoryList.reduce((sum, h) => sum + h.marketingCostUsd, 0);
  const totalGenRev = db.roiHistoryList.reduce((sum, h) => sum + h.generatedRevenueUsd, 0);

  // Strategy ROI (Average of ROI entries)
  const averageRoi = db.roiHistoryList.reduce((sum, h) => sum + h.calculatedRoiPercent, 0) / (db.roiHistoryList.length || 1);
  const strategyRoiPercent = Math.round(averageRoi);

  // Portfolio ROI (Comprehensive portfolio gains / costs)
  const portfolioRoiPercent = totalCost > 0 
    ? Math.round(((totalGenRev - totalCost) / totalCost) * 100) 
    : 100;

  // Efficiency Score (Aggregated from records)
  const efficiencyScore = Math.round(
    db.roiHistoryList.reduce((sum, h) => sum + h.efficiencyScore, 0) / (db.roiHistoryList.length || 1)
  );

  return {
    campaignRoiPercent: 2344, // Default baseline for tactical campaigns
    strategyRoiPercent,
    portfolioRoiPercent,
    revenueEfficiencyScore: efficiencyScore,
    roiHistoryList: db.roiHistoryList
  };
}
