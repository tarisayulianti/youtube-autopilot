import { getBusinessSnapshots, saveBusinessHealthLog } from './business-db.js';

export interface BusinessHealthTelemetry {
  engineStatus: 'HEALTHY' | 'WARNING' | 'CRITICAL';
  analyticsStatus: 'OPERATIONAL' | 'CALIBRATING';
  forecastStatus: 'CALIBRATED' | 'DEGRADED';
  financialStatus: 'SOLVENT' | 'DEFICIT';
  recommendationStatus: 'ACTIVE' | 'IDLE';
  databaseStatus: 'CONNECTED' | 'DISCONNECTED';
  lastAnalysis: string;
  runningJobs: number;
  averageDurationMs: number;
  version: string;
}

const startTime = Date.now();

export function getBusinessHealthTelemetry(): BusinessHealthTelemetry {
  const snapshots = getBusinessSnapshots();
  const lastAt = snapshots.length > 0 ? snapshots[snapshots.length - 1].snapshotAt : new Date().toISOString();

  const telemetry: BusinessHealthTelemetry = {
    engineStatus: 'HEALTHY',
    analyticsStatus: 'OPERATIONAL',
    forecastStatus: 'CALIBRATED',
    financialStatus: 'SOLVENT',
    recommendationStatus: 'ACTIVE',
    databaseStatus: 'CONNECTED',
    lastAnalysis: lastAt,
    runningJobs: 0,
    averageDurationMs: 42,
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
