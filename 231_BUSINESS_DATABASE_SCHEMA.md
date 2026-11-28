# 231 - BUSINESS DATABASE SCHEMA

## Persistent Data Models

All business intelligence records are stored versioned and append-only in the application database:

```typescript
// 1. Business Snapshot
export interface BusinessSnapshot {
  id: string;
  snapshotAt: string;
  overallBusinessScore: number; // 0-100
  version: number;
}

// 2. Financial Snapshot
export interface FinancialSnapshot {
  id: string;
  timestamp: string;
  dailyRevenueUSD: number;
  weeklyRevenueUSD: number;
  monthlyRevenueUSD: number;
  quarterlyRevenueUSD: number;
  yearlyRevenueUSD: number;
  mrrUSD: number;
  arrUSD: number;
  grossProfitUSD: number;
  netProfitUSD: number;
  operatingMarginPct: number;
  revenueGrowthPct: number;
  expenseGrowthPct: number;
  profitGrowthPct: number;
  roiPct: number;
  roasPct: number;
}

// 3. Expense History
export interface ExpenseHistoryRecord {
  period: string;
  timestamp: string;
  aiTokenCostUSD: number;
  renderCostUSD: number;
  storageCostUSD: number;
  bandwidthCostUSD: number;
  voiceCostUSD: number;
  thumbnailCostUSD: number;
  subtitleCostUSD: number;
  gpuCostUSD: number;
  cloudCostUSD: number;
  apiCostUSD: number;
  totalExpenseUSD: number;
  costPerVideoUSD: number;
  costPerViewUSD: number;
  costPerSubscriberUSD: number;
}

// 4. Profit History
export interface ProfitHistoryRecord {
  period: string;
  timestamp: string;
  revenueUSD: number;
  expenseUSD: number;
  netProfitUSD: number;
  grossMarginPct: number;
  roiPct: number;
  paybackPeriodMonths: number;
  breakEvenVideosCount: number;
  profitStabilityScore: number;
  profitRiskScore: number;
}

// 5. Forecast History
export interface ForecastHistoryRecord {
  id: string;
  forecastedAt: string;
  projections: {
    days: number;
    periodLabel: string;
    revenue: { bestCase: number; expected: number; worstCase: number };
    views: { bestCase: number; expected: number; worstCase: number };
    subscribers: { bestCase: number; expected: number; worstCase: number };
    profit: { bestCase: number; expected: number; worstCase: number };
    expectedRPM: number;
    expectedCTR: number;
    expectedRetention: number;
    confidenceIntervalPct: number;
  }[];
}

// 6. Audience Insight
export interface AudienceInsight {
  id: string;
  timestamp: string;
  topCountries: { country: string; percentage: number }[];
  ageDistribution: { ageGroup: string; percentage: number }[];
  genderDistribution: { gender: string; percentage: number }[];
  languages: { language: string; percentage: number }[];
  watchDevices: { device: string; percentage: number }[];
  returningViewersPct: number;
  newViewersPct: number;
  avgSessionTimeMinutes: number;
  audienceLoyaltyScore: number;
  audienceLifetimeValueUSD: number;
}

// 7. Market Insight
export interface MarketInsight {
  id: string;
  timestamp: string;
  marketSharePct: number;
  competitionIndex: number;
  trendSaturationPct: number;
  emergingNiches: string[];
  decliningNiches: string[];
  growthOpportunities: string[];
  threatLevel: string;
  opportunityScore: number;
}

// 8. Executive Business Report
export interface ExecutiveBusinessReport {
  id: string;
  reportType: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  generatedAt: string;
  executiveSummary: string;
  businessScore: number;
  chartsData: {
    revenueVsExpenses: { period: string; revenue: number; expense: number; profit: number }[];
    growthTrajectory: { period: string; views: number; subscribers: number }[];
  };
  kpis: { mrr: number; arr: number; grossMargin: number; netProfit: number; roi: number; rpm: number };
  forecastSummary: string;
  risks: string[];
  recommendations: any[];
  version: number;
}
```
