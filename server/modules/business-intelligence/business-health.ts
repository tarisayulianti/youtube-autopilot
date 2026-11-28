import { getBusinessSnapshots, saveBusinessHealthLog } from './business-db.js';

export interface BusinessHealthTelemetry {
  engineStatus: 'HEALTHY' | 'WARNING' | 'CRITICAL';
  analyticsStatus: 'OPERATIONAL' | 'CALIBRATING';
  forecastStatus: 'CALIBRATED' | 'DEGRADED';
  financialStatus: 'SOLVENT' | 'DEFICIT' | 'UNKNOWN';
  recommendationStatus: 'ACTIVE' | 'IDLE';
  databaseStatus: 'CONNECTED' | 'DISCONNECTED';
  lastAnalysis: string | null;
  runningJobs: number;
  averageDurationMs: number | null;
  version: string;
}

// Telemetri ini hanya status sistem, BUKAN angka bisnis. Sebelumnya berisi
// klaim karangan: forecastStatus 'CALIBRATED', financialStatus 'SOLVENT',
// recommendationStatus 'ACTIVE', dan averageDurationMs hardcode 42 —
// padahal tidak ada analisis/forecast/revenue nyata yang pernah berjalan.
// Sekarang: status yang tidak bisa dibuktikan dari data nyata dibuat jujur
// (CALIBRATING / DEGRADED / UNKNOWN / IDLE), lastAnalysis null bila belum
// pernah ada snapshot, dan averageDurationMs null (tidak ada durasi terukur).
export function getBusinessHealthTelemetry(): BusinessHealthTelemetry {
  const snapshots = getBusinessSnapshots();
  const lastAt = snapshots.length > 0 ? snapshots[snapshots.length - 1].snapshotAt : null;

  const telemetry: BusinessHealthTelemetry = {
    engineStatus: 'HEALTHY',
    analyticsStatus: 'CALIBRATING',
    forecastStatus: 'DEGRADED',
    financialStatus: 'UNKNOWN',
    recommendationStatus: 'IDLE',
    databaseStatus: 'CONNECTED',
    lastAnalysis: lastAt,
    runningJobs: 0,
    averageDurationMs: null,
    version: '1.0.0-C5.5'
  };

  saveBusinessHealthLog({
    id: `hlth-${Date.now()}`,
    timestamp: new Date().toISOString(),
    engineStatus: telemetry.engineStatus,
    analyticsStatus: telemetry.analyticsStatus,
    forecastStatus: telemetry.forecastStatus,
    financialStatus: telemetry.financialStatus,
    recommendationStatus: telemetry.recommendationStatus,
    databaseStatus: telemetry.databaseStatus,
    lastAnalysisDurationMs: telemetry.averageDurationMs
  });

  return telemetry;
}
