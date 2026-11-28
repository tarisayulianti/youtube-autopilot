import { getRealityDB } from './reality-db.js';
import { RealityAuditReport } from './reality-types.js';

/**
 * feedback-score
 * Computes unified system validation and calibration indexes (0-100)
 */
export function calculateRealityIndex(): RealityAuditReport {
  const db = getRealityDB();
  const validations = db.prediction_validations || [];
  const driftEvents = db.drift_events || [];

  // 1. Reality Accuracy Score: Average prediction accuracies over last 15 evaluations.
  // null = belum ada validasi nyata (bukan 93 karangan).
  let realityAccuracyScore: number | null = null;
  if (validations.length > 0) {
    const measured = validations.slice(0, 15)
      .map((v) => v.validationAccuracy)
      .filter((a): a is number => a !== null);
    if (measured.length > 0) {
      realityAccuracyScore = parseFloat((measured.reduce((a, b) => a + b, 0) / measured.length).toFixed(2));
    }
  }

  // 2. Reality Confidence Score — null bila belum ada validasi nyata.
  let realityConfidenceScore: number | null = null;
  if (validations.length > 0) {
    const measured = validations.slice(0, 15)
      .map((v) => v.predictionReliability)
      .filter((a): a is number => a !== null);
    if (measured.length > 0) {
      realityConfidenceScore = parseFloat((measured.reduce((a, b) => a + b, 0) / measured.length).toFixed(2));
    }
  }

  // 3. Reality Freshness Score: Recency factor since last check.
  // null = watchdog belum pernah jalan (bukan 100 karangan).
  let realityFreshnessScore: number | null = null;
  if (db.lastWatchdogRun) {
    const elapsedHrs = (Date.now() - new Date(db.lastWatchdogRun).getTime()) / 3600000;
    realityFreshnessScore = Math.max(0, Math.round(100 - (elapsedHrs * 2))); // drops 2% per hour elapsed
  }

  // 4. Reality Drift Score: Decreased by high severity drift events present inside the buffer.
  // null = belum ada event drift yang tercatat (bukan 95 karangan).
  let realityDriftScore: number | null = null;
  if (driftEvents.length > 0) {
    const criticalDriftsCount = driftEvents.filter(d => d.driftSeverity === 'high' || d.driftSeverity === 'medium').length;
    realityDriftScore = Math.max(10, 95 - (criticalDriftsCount * 6));
  }

  // 5. Reality Reliability Score — null bila akurasi/confidence belum terukur.
  const realityReliabilityScore = (realityAccuracyScore !== null && realityConfidenceScore !== null)
    ? parseFloat(((realityAccuracyScore * 0.5) + (realityConfidenceScore * 0.5)).toFixed(2))
    : null;

  // 6. Overall Blended Reality Index Formula — null bila ada komponen yang belum terukur.
  const overallRealityIndex = (realityAccuracyScore !== null && realityConfidenceScore !== null && realityFreshnessScore !== null && realityDriftScore !== null && realityReliabilityScore !== null)
    ? Math.min(100, Math.max(0, Math.round(
        realityAccuracyScore * 0.35 +
        realityConfidenceScore * 0.20 +
        realityFreshnessScore * 0.15 +
        realityDriftScore * 0.20 +
        realityReliabilityScore * 0.10
      )))
    : null;

  return {
    auditId: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    realityAccuracyScore,
    realityConfidenceScore,
    realityFreshnessScore,
    realityDriftScore,
    realityReliabilityScore,
    overallRealityIndex
  };
}
