import { getDB, saveDB } from '../../db.js';

export interface BusinessSnapshot {
  id: string;
  snapshotAt: string;
  overallBusinessScore: number; // 0-100
  version: number;
}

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

export interface RevenueHistoryRecord {
  period: string; // e.g., "2026-07"
  timestamp: string;
  longFormRevenueUSD: number;
  shortsRevenueUSD: number;
  sponsorshipRevenueUSD: number;
  membershipRevenueUSD: number;
  affiliateRevenueUSD: number;
  totalRevenueUSD: number;
}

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
  profitStabilityScore: number; // 0-100
  profitRiskScore: number; // 0-100
}

export interface ForecastPeriodProjection {
  days: number;
  periodLabel: '7_DAYS' | '30_DAYS' | '90_DAYS' | '180_DAYS' | '365_DAYS';
  forecastedAt: string;
  revenue: { bestCase: number; expected: number; worstCase: number };
  views: { bestCase: number; expected: number; worstCase: number };
  subscribers: { bestCase: number; expected: number; worstCase: number };
  profit: { bestCase: number; expected: number; worstCase: number };
  expectedRPM: number;
  expectedCTR: number;
  expectedRetention: number;
  confidenceIntervalPct: number;
}

export interface ForecastHistoryRecord {
  id: string;
  forecastedAt: string;
  projections: ForecastPeriodProjection[];
}

export interface TrendHistoryRecord {
  id: string;
  timestamp: string;
  growthTrend: 'EXPONENTIAL' | 'STEADY' | 'PLATEAU' | 'DECLINING';
  revenueTrend: 'UP' | 'DOWN' | 'STABLE';
  audienceTrend: 'UP' | 'DOWN' | 'STABLE';
  ctrTrend: 'UP' | 'DOWN' | 'STABLE';
  retentionTrend: 'UP' | 'DOWN' | 'STABLE';
  uploadTrend: 'UP' | 'DOWN' | 'STABLE';
  publishingTrend: 'UP' | 'DOWN' | 'STABLE';
  decisionAccuracyTrend: 'UP' | 'DOWN' | 'STABLE';
  learningAccuracyTrend: 'UP' | 'DOWN' | 'STABLE';
  businessOverallTrend: 'EXCELLENT' | 'STABLE' | 'WARNING';
}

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
  audienceLoyaltyScore: number; // 0-100
  audienceLifetimeValueUSD: number;
}

export interface MarketInsight {
  id: string;
  timestamp: string;
  marketSharePct: number;
  competitionIndex: number; // 0-100
  trendSaturationPct: number;
  emergingNiches: string[];
  decliningNiches: string[];
  growthOpportunities: string[];
  threatLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  opportunityScore: number; // 0-100
}

export interface BenchmarkHistoryRecord {
  id: string;
  timestamp: string;
  vsPreviousWeekPct: number;
  vsPreviousMonthPct: number;
  vsPreviousQuarterPct: number;
  vsPreviousYearPct: number;
  topPerformingPeriod: string;
  worstPeriod: string;
  bestPerformingVideoTitle: string;
  bestPerformingVideoRevenueUSD: number;
  worstPerformingVideoTitle: string;
  worstPerformingVideoRevenueUSD: number;
}

export interface BusinessRecommendation {
  id: string;
  title: string;
  action: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  confidence: number; // 0-100
  expectedImpact: string;
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
  estimatedROI: string;
  estimatedRevenueIncreaseUSD: number;
  createdAt: string;
}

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
  kpis: {
    mrr: number;
    arr: number;
    grossMargin: number;
    netProfit: number;
    roi: number;
    rpm: number;
  };
  forecastSummary: string;
  risks: string[];
  recommendations: BusinessRecommendation[];
  version: number;
}

export interface BusinessHealthLog {
  id: string;
  timestamp: string;
  engineStatus: 'HEALTHY' | 'WARNING' | 'CRITICAL';
  analyticsStatus: 'OPERATIONAL' | 'CALIBRATING';
  forecastStatus: 'CALIBRATED' | 'DEGRADED';
  financialStatus: 'SOLVENT' | 'DEFICIT' | 'UNKNOWN';
  recommendationStatus: 'ACTIVE' | 'IDLE';
  databaseStatus: 'CONNECTED' | 'DISCONNECTED';
  lastAnalysisDurationMs: number | null; // null bila tidak ada durasi terukur
}

// PERSISTENCE GETTERS & SETTERS (Append-only & Versioned)

function initList(key: string): any[] {
  const db = getDB() as any;
  if (!db[key]) {
    db[key] = [];
    saveDB(db);
  }
  return db[key];
}

function appendRecord(key: string, record: any): void {
  const list = initList(key);
  list.push(record);
  const db = getDB() as any;
  db[key] = list;
  saveDB(db);
}

export function getBusinessSnapshots(): BusinessSnapshot[] {
  return initList('businessSnapshots');
}
export function saveBusinessSnapshot(snapshot: BusinessSnapshot): void {
  appendRecord('businessSnapshots', snapshot);
}

export function getFinancialSnapshots(): FinancialSnapshot[] {
  return initList('financialSnapshots');
}
export function saveFinancialSnapshot(snapshot: FinancialSnapshot): void {
  appendRecord('financialSnapshots', snapshot);
}

export function getRevenueHistory(): RevenueHistoryRecord[] {
  return initList('revenueHistory');
}
export function saveRevenueRecord(record: RevenueHistoryRecord): void {
  appendRecord('revenueHistory', record);
}

export function getExpenseHistory(): ExpenseHistoryRecord[] {
  return initList('expenseHistory');
}
export function saveExpenseRecord(record: ExpenseHistoryRecord): void {
  appendRecord('expenseHistory', record);
}

export function getProfitHistory(): ProfitHistoryRecord[] {
  return initList('profitHistory');
}
export function saveProfitRecord(record: ProfitHistoryRecord): void {
  appendRecord('profitHistory', record);
}

export function getForecastHistory(): ForecastHistoryRecord[] {
  return initList('forecastHistory');
}
export function saveForecastRecord(record: ForecastHistoryRecord): void {
  appendRecord('forecastHistory', record);
}

export function getTrendHistory(): TrendHistoryRecord[] {
  return initList('trendHistory');
}
export function saveTrendRecord(record: TrendHistoryRecord): void {
  appendRecord('trendHistory', record);
}

export function getAudienceInsights(): AudienceInsight[] {
  return initList('audienceInsights');
}
export function saveAudienceInsight(insight: AudienceInsight): void {
  appendRecord('audienceInsights', insight);
}

export function getMarketInsights(): MarketInsight[] {
  return initList('marketInsights');
}
export function saveMarketInsight(insight: MarketInsight): void {
  appendRecord('marketInsights', insight);
}

export function getBenchmarkHistory(): BenchmarkHistoryRecord[] {
  return initList('benchmarkHistory');
}
export function saveBenchmarkRecord(record: BenchmarkHistoryRecord): void {
  appendRecord('benchmarkHistory', record);
}

export function getExecutiveBusinessReports(): ExecutiveBusinessReport[] {
  return initList('executiveBusinessReports');
}
export function saveExecutiveBusinessReport(report: ExecutiveBusinessReport): void {
  appendRecord('executiveBusinessReports', report);
}

export function getBusinessRecommendations(): BusinessRecommendation[] {
  return initList('businessRecommendations');
}
export function saveBusinessRecommendation(rec: BusinessRecommendation): void {
  const list = initList('businessRecommendations');
  const idx = list.findIndex(r => r.id === rec.id);
  if (idx >= 0) {
    list[idx] = rec;
  } else {
    list.push(rec);
  }
  const db = getDB() as any;
  db.businessRecommendations = list;
  saveDB(db);
}

export function getBusinessHealthLogs(): BusinessHealthLog[] {
  return initList('businessHealthLogs');
}
export function saveBusinessHealthLog(log: BusinessHealthLog): void {
  appendRecord('businessHealthLogs', log);
}
