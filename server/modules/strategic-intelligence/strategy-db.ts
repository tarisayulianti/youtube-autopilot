import { getDB, saveDB } from '../../db.js';

// K4/S6-prinsip: angka tanpa sumber data nyata = null ("Belum ada data"),
// bukan angka karangan. Field yang tidak selalu bisa dihitung dari riwayat
// video nyata (db.videos) dideklarasikan `number | null` — revenue/RPM
// tidak ada di mana pun di DB, pertumbuhan periode sebelumnya tidak
// tersimpan, dan skor 0-100 (konsistensi, stabilitas, kesehatan channel)
// tidak punya dasar hitung yang jujur.

export interface ChannelPerformanceSummary {
  period: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  analyzedAt: string;
  /** Jumlah views seluruh video riwayat yang usable (views > 0). */
  views: number;
  /** Jumlah views x durasi tonton rata-rata tiap video, dalam jam. */
  watchTimeHours: number;
  /** null: tidak ada riwayat subscriber per periode di data mana pun. */
  subscribersGained: number | null;
  /** null: tidak ada data revenue di mana pun. */
  revenue: number | null;
  /** null: tidak ada data revenue di mana pun. */
  rpm: number | null;
  /** Median CTR riwayat video. null bila tidak ada video dengan data CTR. */
  ctr: number | null;
  /** Median averagePercentageViewed riwayat. null bila tidak ada datanya. */
  retention: number | null;
  /** null: tidak ada data impressions di riwayat video. */
  impressions: number | null;
  /** Median (likes+comments+shares)/views riwayat (%). null bila tak ada data interaksi. */
  engagementRate: number | null;
  /** Jumlah video riwayat yang usable (views > 0). */
  uploadsCount: number;
  /**
   * Persentase video riwayat yang views-nya DI ATAS median views riwayat.
   * Definisi ini ditulis eksplisit agar angkanya bisa dicek ulang dari data.
   */
  successRate: number;
  /** null: tidak ada snapshot periode sebelumnya untuk dibandingkan. */
  growthVelocity: number | null;
  /** null: tidak ada dasar hitung yang jujur. */
  consistencyScore: number | null;
  /** null: tidak ada data revenue untuk menilai stabilitas. */
  revenueStabilityScore: number | null;
  /** null: tidak ada dasar hitung yang jujur. */
  audienceStabilityScore: number | null;
}

export interface KPIComparison {
  metric: string;
  currentValue: number | null;
  /** null: tidak ada nilai periode sebelumnya yang tersimpan. */
  previousValue: number | null;
  /** null: tidak bisa dihitung tanpa nilai periode sebelumnya. */
  changePercentage: number | null;
  trend: 'UP' | 'DOWN' | 'STABLE' | 'UNKNOWN';
  unit: string;
}

export interface GrowthForecast {
  forecastPeriod: '1_WEEK' | '1_MONTH' | '1_QUARTER' | '1_YEAR';
  forecastedAt: string;
  expectedViews: { min: number; expected: number; max: number };
  /** Semua null: tidak ada data revenue sebagai basis proyeksi. */
  expectedRevenue: { min: number | null; expected: number | null; max: number | null };
  /** Semua null: tidak ada riwayat subscriber sebagai basis proyeksi. */
  expectedSubscribers: { min: number | null; expected: number | null; max: number | null };
  /** null: tidak ada data RPM sebagai basis proyeksi. */
  expectedRPM: number | null;
  expectedWatchTimeHours: number;
  /** null: tidak ada dasar hitung yang jujur. */
  channelHealthScore: number | null;
  /** null: tidak ada dasar hitung yang jujur. */
  confidenceLevel: number | null;
}

export interface NichePerformanceItem {
  nicheName: string;
  videoCount: number;
  /** Rata-rata views video kategori ini (dari riwayat nyata). */
  avgViews: number;
  /** Median CTR video kategori ini. null bila tidak ada data CTR. */
  avgCTR: number | null;
  /** null: tidak ada data revenue per kategori. */
  avgRPM: number | null;
  /** null: tidak ada data revenue per kategori. */
  totalRevenue: number | null;
  status: 'BEST_PERFORMING' | 'EMERGING' | 'STABLE' | 'DECLINING' | 'SEASONAL' | 'EVERGREEN';
  recommendation: 'INCREASE' | 'MAINTAIN' | 'REDUCE' | 'STOP' | 'EXPLORE_NEW';
  /** null: tidak ada data periode sebelumnya per kategori. */
  growthRate: number | null;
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
  /** percentage = pangsa jumlah video kategori ini dari seluruh video usable. */
  categories: { name: string; percentage: number; riskLevel: 'Low' | 'Medium' | 'High' | 'UNKNOWN'; expectedReturnUSD: number | null }[];
  /** null: tidak ada dasar hitung yang jujur. */
  overallRiskScore: number | null; // 0-100
  /** null: tidak ada dasar hitung yang jujur. */
  diversificationScore: number | null; // 0-100
  portfolioHealth: 'EXCELLENT' | 'BALANCED' | 'CONCENTRATED' | 'HIGH_RISK';
}

export interface ExecutiveDecisionItem {
  id: string;
  category: 'CONTENT' | 'BUDGET' | 'NICHE' | 'FORMAT' | 'SCHEDULE';
  title: string;
  action: string;
  reason: string;
  /** null: tidak ada dasar hitung yang jujur. */
  confidence: number | null; // 0-100
  expectedImpact: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  createdAt: string;
}

export interface ChannelStrategicScore {
  /** null: semua komponen skor tidak punya dasar hitung yang jujur. */
  overallScore: number | null; // 0-100
  updatedAt: string;
  components: {
    growth: number | null;
    revenue: number | null;
    audience: number | null;
    retention: number | null;
    ctr: number | null;
    consistency: number | null;
    risk: number | null;
    innovation: number | null;
    roi: number | null;
    diversification: number | null;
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
