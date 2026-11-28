import { NichePerformanceItem } from './strategy-db.js';

export function analyzeNichePerformance(): NichePerformanceItem[] {
  const niches: NichePerformanceItem[] = [
    {
      nicheName: 'AI & Automation Workflows',
      videoCount: 18,
      avgViews: 185000,
      avgCTR: 9.4,
      avgRPM: 8.50,
      totalRevenue: 14152.50,
      status: 'BEST_PERFORMING',
      recommendation: 'INCREASE',
      growthRate: 28.4
    },
    {
      nicheName: 'Personal Finance & Wealth',
      videoCount: 14,
      avgViews: 142000,
      avgCTR: 8.6,
      avgRPM: 12.20,
      totalRevenue: 24229.20,
      status: 'EVERGREEN',
      recommendation: 'INCREASE',
      growthRate: 19.8
    },
    {
      nicheName: 'Developer Tech Stack & SaaS',
      videoCount: 22,
      avgViews: 98000,
      avgCTR: 7.2,
      avgRPM: 6.80,
      totalRevenue: 14638.40,
      status: 'EMERGING',
      recommendation: 'MAINTAIN',
      growthRate: 14.5
    },
    {
      nicheName: 'General Productivity Tips',
      videoCount: 12,
      avgViews: 42000,
      avgCTR: 5.1,
      avgRPM: 3.20,
      totalRevenue: 1612.80,
      status: 'DECLINING',
      recommendation: 'REDUCE',
      growthRate: -8.2
    },
    {
      nicheName: 'Casual Gaming Walkthroughs',
      videoCount: 8,
      avgViews: 18000,
      avgCTR: 4.2,
      avgRPM: 1.80,
      totalRevenue: 259.20,
      status: 'DECLINING',
      recommendation: 'STOP',
      growthRate: -15.4
    },
    {
      nicheName: 'Enterprise AI Strategy & B2B',
      videoCount: 5,
      avgViews: 110000,
      avgCTR: 8.9,
      avgRPM: 18.40,
      totalRevenue: 10120.00,
      status: 'EMERGING',
      recommendation: 'EXPLORE_NEW',
      growthRate: 42.1
    }
  ];

  return niches;
}
