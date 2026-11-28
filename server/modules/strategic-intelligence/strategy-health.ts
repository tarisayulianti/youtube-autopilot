import { getStrategicReports, getExecutiveDecisions } from './strategy-db.js';
import { calculateChannelStrategicScore } from './executive-engine.js';

export interface StrategyHealthTelemetry {
  engineStatus: 'RUNNING' | 'IDLE' | 'HEALTHY';
  version: string;
  runtimeSeconds: number;
  /** null bila belum ada laporan yang pernah dibuat. */
  lastAnalysisAt: string | null;
  reportsGenerated: number;
  /** null: akurasi forecast tidak pernah diukur dari data nyata (dulu hardcode 91.8). */
  forecastAccuracy: number | null; // percentage
  learningStatus: 'ACTIVE' | 'CALIBRATED';
  decisionCount: number;
  /** null bila belum ada keputusan yang tersimpan (dulu fallback karangan 94). */
  averageConfidence: number | null;
  /** null: tidak ada metrik ROI nyata (dulu hardcode 1412.5). */
  averageROI: number | null; // percentage
  /** null: skor strategis tidak bisa dihitung dari data yang ada. */
  channelScore: number | null;
}

const startTime = Date.now();

export function getStrategyHealthStatus(): StrategyHealthTelemetry {
  const reports = getStrategicReports();
  const decisions = getExecutiveDecisions();
  const scoreObj = calculateChannelStrategicScore();

  const avgConf = decisions.length > 0
    ? Math.round(decisions.reduce((acc, d) => acc + (d.confidence ?? 0), 0) / decisions.length)
    : null;

  return {
    engineStatus: 'HEALTHY',
    version: '1.0.0-C5.3',
    runtimeSeconds: Math.floor((Date.now() - startTime) / 1000),
    lastAnalysisAt: reports.length > 0 ? reports[reports.length - 1].generatedAt : null,
    reportsGenerated: reports.length,
    forecastAccuracy: null, // tidak pernah diukur — jangan mengarang angka akurasi
    learningStatus: 'ACTIVE',
    decisionCount: decisions.length,
    averageConfidence: avgConf,
    averageROI: null, // tidak ada metrik ROI nyata
    channelScore: scoreObj.overallScore
  };
}
