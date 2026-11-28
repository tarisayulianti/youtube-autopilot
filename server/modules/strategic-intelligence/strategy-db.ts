import { getDB, saveDB } from '../../db.js';

export interface ChannelPerformanceSummary {
  period: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  analyzedAt: string;
  views: number;
  watchTimeHours: number;
  subscribersGained: number;
  revenue: number;
  rpm: number;
  ctr: number;
  retention: number;
  impressions: number;
  engagementRate: number;
  uploadsCount: number;
  successRate: number; // percentage
  growthVelocity: number; // percentage vs prior period
  consistencyScore: number; // 0-100
  revenueStabilityScore: number; // 0-100
  audienceStabilityScore: number; // 0-100
}

export interface KPIComparison {
  metric: string;
  currentValue: number;
  previousValue: number;
  changePercentage: number;
  trend: 'UP' | 'DOWN' | 'STABLE';
  unit: string;
}

export interface GrowthForecast {
  forecastPeriod: '1_WEEK' | '1_MONTH' | '1_QUARTER' | '1_YEAR';
  forecastedAt: string;
  expectedViews: { min: number; expected: number; max: number };
  expectedRevenue: { min: number; expected: number; max: number };
  expectedSubscribers: { min: number; expected: number; max: number };
  expectedRPM: number;
  expectedWatchTimeHours: number;
  channelHealthScore: number; // 0-100
  confidenceLevel: number; // 0-100
}

export interface NichePerformanceItem {
  nicheName: string;
  videoCount: number;
  avgViews: number;
  avgCTR: number;
  avgRPM: number;
  totalRevenue: number;
  status: 'BEST_PERFORMING' | 'EMERGING' | 'STABLE' | 'DECLINING' | 'SEASONAL' | 'EVERGREEN';
  recommendation: 'INCREASE' | 'MAINTAIN' | 'REDUCE' | 'STOP' | 'EXPLORE_NEW';
  growthRate: number;
}

export interface ROIMetric {
  category: string; // Topic / Series / Playlist / Niche / Format
  name: string;
  format: 'Shorts' | 'Long-form' | 'Hybrid';
  renderCostUSD: number;
  productionCostUSD: number;
  totalCostUSD: number;
  revenueUSD: number;
  profitUSD: number;
  roiPercentage: number;
  profitMarginPercentage: number;
  recommendation: string;
}

export interface BudgetAllocationPlan {
  period: string;
  totalBudgetUSD: number;
  renderingBudgetUSD: number;
  publishingBudgetUSD: number;
  aiGenerationBudgetUSD: number;
  thumbnailBudgetUSD: number;
  voiceBudgetUSD: number;
  storageBudgetUSD: number;
  recommendation: 'INCREASE' | 'DECREASE' | 'FREEZE' | 'MAINTAIN';
  notes: string;
}

export interface UploadStrategyRecommendation {
  recommendedCadence: 'Daily' | 'Twice Daily' | 'Weekly' | 'Hybrid';
  uploadsPerWeek: number;
  uploadsPerMonth: number;
  shortsRatio: number; // percentage e.g. 40
  longFormRatio: number; // percentage e.g. 60
  optimalPublishWindows: string[];
  expectedVelocityImpact: string;
}

export interface PortfolioAnalysis {
  categories: { name: string; percentage: number; riskLevel: 'Low' | 'Medium' | 'High'; expectedReturnUSD: number }[];
  overallRiskScore: number; // 0-100
  diversificationScore: number; // 0-100
  portfolioHealth: 'EXCELLENT' | 'BALANCED' | 'CONCENTRATED' | 'HIGH_RISK';
}

export interface ExecutiveDecisionItem {
  id: string;
  category: 'CONTENT' | 'BUDGET' | 'NICHE' | 'FORMAT' | 'SCHEDULE';
  title: string;
  action: string;
  reason: string;
  confidence: number; // 0-100
  expectedImpact: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  createdAt: string;
}

export interface ChannelStrategicScore {
  overallScore: number; // 0-100
  updatedAt: string;
  components: {
    growth: number;
    revenue: number;
    audience: number;
    retention: number;
    ctr: number;
    consistency: number;
    risk: number;
    innovation: number;
    roi: number;
    diversification: number;
  };
}

export interface CEOStrategicReport {
  id: string;
  reportType: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  generatedAt: string;
  strategicScore: ChannelStrategicScore;
  executiveSummary: string;
  strengths: string[];
  weaknesses: string[];
  risks: string[];
  opportunities: string[];
  strategicPriorities: string[];
  recommendedActions: ExecutiveDecisionItem[];
  version: number;
}

// PERSISTENCE GETTERS & SETTERS
export function getStrategicReports(): CEOStrategicReport[] {
  const db = getDB() as any;
  if (!db.strategicReports) {
    db.strategicReports = [];
    saveDB(db);
  }
  return db.strategicReports;
}

export function saveStrategicReport(report: CEOStrategicReport): void {
  const list = getStrategicReports();
  list.push(report);
  const db = getDB() as any;
  db.strategicReports = list;
  saveDB(db);
}

export function getStrategicForecasts(): GrowthForecast[] {
  const db = getDB() as any;
  if (!db.strategicForecasts) {
    db.strategicForecasts = [];
    saveDB(db);
  }
  return db.strategicForecasts;
}

export function saveStrategicForecast(forecast: GrowthForecast): void {
  const list = getStrategicForecasts();
  list.push(forecast);
  const db = getDB() as any;
  db.strategicForecasts = list;
  saveDB(db);
}

export function getChannelKPIs(): ChannelPerformanceSummary[] {
  const db = getDB() as any;
  if (!db.channelKPIs) {
    db.channelKPIs = [];
    saveDB(db);
  }
  return db.channelKPIs;
}

export function saveChannelKPI(kpi: ChannelPerformanceSummary): void {
  const list = getChannelKPIs();
  list.push(kpi);
  const db = getDB() as any;
  db.channelKPIs = list;
  saveDB(db);
}

export function getExecutiveDecisions(): ExecutiveDecisionItem[] {
  const db = getDB() as any;
  if (!db.executiveDecisions) {
    db.executiveDecisions = [];
    saveDB(db);
  }
  return db.executiveDecisions;
}

export function saveExecutiveDecision(decision: ExecutiveDecisionItem): void {
  const list = getExecutiveDecisions();
  const idx = list.findIndex(d => d.id === decision.id);
  if (idx >= 0) {
    list[idx] = decision;
  } else {
    list.push(decision);
  }
  const db = getDB() as any;
  db.executiveDecisions = list;
  saveDB(db);
}
