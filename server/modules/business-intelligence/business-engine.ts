import { calculatePlatformAnalytics } from './analytics-engine.js';
import { calculateFinancialMetrics } from './financial-engine.js';
import { calculateCostMetrics } from './cost-engine.js';
import { calculateProfitability } from './profit-engine.js';
import { analyzeBusinessTrends } from './trend-engine.js';
import { analyzeAudienceInsights } from './audience-engine.js';
import { analyzeMarketDynamics } from './market-engine.js';
import { calculatePerformanceBenchmarks } from './benchmark-engine.js';
import { generateBusinessForecasts } from './forecast-engine.js';
import { generateCEORecommendations } from './recommendation-engine.js';
import { generateExecutiveBusinessReport } from './executive-report-engine.js';

export interface CompleteBusinessIntelligenceData {
  analyzedAt: string;
  businessScore: number | null;
  analytics: ReturnType<typeof calculatePlatformAnalytics>;
  financials: ReturnType<typeof calculateFinancialMetrics>;
  costs: ReturnType<typeof calculateCostMetrics>;
  profitability: ReturnType<typeof calculateProfitability>;
  trends: ReturnType<typeof analyzeBusinessTrends>;
  audience: ReturnType<typeof analyzeAudienceInsights>;
  market: ReturnType<typeof analyzeMarketDynamics>;
  benchmarks: ReturnType<typeof calculatePerformanceBenchmarks>;
  forecasts: ReturnType<typeof generateBusinessForecasts>;
  recommendations: ReturnType<typeof generateCEORecommendations>;
  latestReport: ReturnType<typeof generateExecutiveBusinessReport>;
}

// TIDAK ADA sumber data bisnis nyata di app ini, jadi semua sub-engine saat
// ini mengembalikan null. Pipeline ini TIDAK BOLEH mengarang businessScore
// (sebelumnya hardcode 93) dan TIDAK BOLEH menyimpan BusinessSnapshot.
// Bila semua bagiannya null, kembalikan null.
export function runBusinessIntelligencePipeline(): CompleteBusinessIntelligenceData | null {
  console.log('[INFO] Running Business Intelligence Engine Analysis Pipeline...');
  const startTime = Date.now();

  const analytics = calculatePlatformAnalytics();
  const financials = calculateFinancialMetrics();
  const costs = calculateCostMetrics();
  const profitability = calculateProfitability();
  const trends = analyzeBusinessTrends();
  const audience = analyzeAudienceInsights();
  const market = analyzeMarketDynamics();
  const benchmarks = calculatePerformanceBenchmarks();
  const forecasts = generateBusinessForecasts();
  const recommendations = generateCEORecommendations();
  const report = generateExecutiveBusinessReport('MONTHLY');

  const durationMs = Date.now() - startTime;

  const allNull = [
    analytics, financials, costs, profitability, trends, audience,
    market, benchmarks, forecasts, recommendations, report
  ].every((part) => part === null);

  if (allNull) {
    console.log(`[WARN] Business Intelligence analysis has no real data source; returning null in ${durationMs}ms. No snapshot saved.`);
    return null;
  }

  // Sebagian data nyata tersedia, tapi tidak ada businessScore yang bisa
  // dihitung secara jujur dari data tersebut — skor tetap null dan tidak ada
  // BusinessSnapshot yang disimpan (snapshot butuh skor numerik nyata).
  console.log(`[SUCCESS] Business Intelligence Engine Analysis Complete in ${durationMs}ms. No business score available from real data.`);

  return {
    analyzedAt: new Date().toISOString(),
    businessScore: null,
    analytics,
    financials,
    costs,
    profitability,
    trends,
    audience,
    market,
    benchmarks,
    forecasts,
    recommendations,
    latestReport: report
  };
}
