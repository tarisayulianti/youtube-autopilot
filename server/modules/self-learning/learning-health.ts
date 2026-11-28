import { getLearningSessions, getKnowledgeBase, getErrorDiagnostics } from './learning-db.js';

export interface LearningHealthStatus {
  engineStatus: 'HEALTHY' | 'DEGRADED' | 'OFFLINE';
  version: string;
  uptimeSeconds: number;
  totalLearningSessions: number;
  knowledgeBaseSize: number;
  // K4 (28 Nov 2026): akurasi/error/drift nullable — tanpa diagnostik nyata
  // nilainya null ("Belum ada data"), bukan fallback karangan 91.5/8.5/-0.8.
  predictionAccuracy: number | null;
  averageError: number | null;
  confidenceDrift: number | null;
  optimizationCount: number;
  learningQueueSize: number;
  lastSessionAt: string | null;
}

const startTime = Date.now();

/**
 * LEARNING HEALTH ENGINE
 * Computes health metrics and status telemetry for self-learning subsystems.
 */
export function getLearningEngineHealth(): LearningHealthStatus {
  const sessions = getLearningSessions();
  const knowledge = getKnowledgeBase();
  const diagnostics = getErrorDiagnostics();

  const lastDiag = diagnostics[diagnostics.length - 1] || null;

  const lastSession = sessions[sessions.length - 1];
  const hasData = diagnostics.length > 0 || sessions.length > 0;

  return {
    // Tanpa sesi maupun diagnostik, engine OFFLINE — bukan HEALTHY.
    engineStatus: hasData ? 'HEALTHY' : 'OFFLINE',
    version: '1.0.0-C5.2',
    uptimeSeconds: Math.floor((Date.now() - startTime) / 1000),
    totalLearningSessions: sessions.length,
    knowledgeBaseSize: knowledge.length,
    predictionAccuracy: lastDiag ? lastDiag.predictionAccuracy : null,
    averageError: lastDiag ? lastDiag.overallPredictionError : null,
    confidenceDrift: lastDiag ? lastDiag.confidenceDrift : null,
    optimizationCount: sessions.filter(s => s.weightsUpdated).length,
    learningQueueSize: 0,
    lastSessionAt: lastSession ? lastSession.completedAt : null
  };
}
