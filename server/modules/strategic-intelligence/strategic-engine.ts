import { analyzeChannelPerformance } from './channel-analyzer.js';
import { generateKPISet } from './kpi-engine.js';
import { generateGrowthForecast } from './growth-engine.js';
import { analyzeNichePerformance } from './niche-engine.js';
import { calculateROIMetrics } from './roi-engine.js';
import { calculateBudgetAllocation } from './budget-engine.js';
import { calculateUploadStrategy } from './upload-strategy.js';
import { analyzePortfolioAllocation } from './portfolio-engine.js';
import { generateLongTermForecast } from './forecast-engine.js';
import { generateCEOReport, calculateChannelStrategicScore, generateExecutiveDecisions } from './executive-engine.js';

export interface CompleteStrategicCockpitData {
  analyzedAt: string;
  strategicScore: ReturnType<typeof calculateChannelStrategicScore>;
  channelPerformance: ReturnType<typeof analyzeChannelPerformance>;
  kpiSet: ReturnType<typeof generateKPISet>;
  growthForecast: ReturnType<typeof generateGrowthForecast>;
  nicheMatrix: ReturnType<typeof analyzeNichePerformance>;
  roiMetrics: ReturnType<typeof calculateROIMetrics>;
  budgetPlan: ReturnType<typeof calculateBudgetAllocation>;
  uploadStrategy: ReturnType<typeof calculateUploadStrategy>;
  portfolioAllocation: ReturnType<typeof analyzePortfolioAllocation>;
  longTermForecast: ReturnType<typeof generateLongTermForecast>;
  executiveDecisions: ReturnType<typeof generateExecutiveDecisions>;
  latestReport: ReturnType<typeof generateCEOReport>;
}

// Bila performa channel null (riwayat video usable < 3), seluruh analisis
// strategis tidak punya basis data -> return null dan JANGAN memanggil
// engine lain (agar tidak ada snapshot/forecast/laporan yang tersimpan
// dari data yang tidak cukup). Route membalas 503 INSUFFICIENT_DATA.
export function runFullStrategicAnalysis(): CompleteStrategicCockpitData | null {
  console.log('[INFO] Starting Strategic Intelligence Engine Full Business Analysis...');

  const score = calculateChannelStrategicScore();
  const perf = analyzeChannelPerformance('MONTHLY');
  if (perf === null) {
    console.log('[WARN] Strategic analysis aborted: insufficient video history (need >= 3 videos with views > 0).');
    return null;
  }
  const kpis = generateKPISet('MONTHLY');
  const growth = generateGrowthForecast('1_MONTH');
  const niches = analyzeNichePerformance();
  const roi = calculateROIMetrics();
  const budget = calculateBudgetAllocation();
  const upload = calculateUploadStrategy();
  const portfolio = analyzePortfolioAllocation();
  const longTerm = generateLongTermForecast();
  const decisions = generateExecutiveDecisions();
  const report = generateCEOReport('MONTHLY');

  console.log('[SUCCESS] Strategic Intelligence Engine Business Analysis Complete.');

  return {
    analyzedAt: new Date().toISOString(),
    strategicScore: score,
    channelPerformance: perf,
    kpiSet: kpis,
    growthForecast: growth,
    nicheMatrix: niches,
    roiMetrics: roi,
    budgetPlan: budget,
    uploadStrategy: upload,
    portfolioAllocation: portfolio,
    longTermForecast: longTerm,
    executiveDecisions: decisions,
    latestReport: report
  };
}
