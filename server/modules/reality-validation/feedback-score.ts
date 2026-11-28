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

  // 1. Reality Accuracy Score: Average prediction accuracies over last 15 evaluations
  let realityAccuracyScore = 93; // default high index
  if (validations.length > 0) {
    const totalAccuracy = validations.slice(0, 15).reduce((acc, curr) => acc + curr.validationAccuracy, 0);
    realityAccuracyScore = parseFloat((totalAccuracy / Math.min(15, validations.length)).toFixed(2));
  }

  // 2. Reality Confidence Score
  let realityConfidenceScore = 91;
  if (validations.length > 0) {
    const totalConfidence = validations.slice(0, 15).reduce((acc, curr) => acc + curr.predictionReliability, 0);
    realityConfidenceScore = parseFloat((totalConfidence / Math.min(15, validations.length)).toFixed(2));
  }

  // 3. Reality Freshness Score: Recency factor since last check.
  let realityFreshnessScore = 100;
  if (db.lastWatchdogRun) {
    const elapsedHrs = (Date.now() - new Date(db.lastWatchdogRun).getTime()) / 3600000;
    realityFreshnessScore = Math.max(0, Math.round(100 - (elapsedHrs * 2))); // drops 2% per hour elapsed
  }

  // 4. Reality Drift Score: Decreased by high severity drift events present inside the buffer
  let realityDriftScore = 95;
  const criticalDriftsCount = driftEvents.filter(d => d.driftSeverity === 'high' || d.driftSeverity === 'medium').length;
  realityDriftScore = Math.max(10, realityDriftScore - (criticalDriftsCount * 6));

  // 5. Reality Reliability Score
  const realityReliabilityScore = parseFloat(((realityAccuracyScore * 0.5) + (realityConfidenceScore * 0.5)).toFixed(2));

  // 6. Overall Blended Reality Index Formula
  const overallRealityIndex = Math.round(
    realityAccuracyScore * 0.35 +
    realityConfidenceScore * 0.20 +
    realityFreshnessScore * 0.15 +
    realityDriftScore * 0.20 +
    realityReliabilityScore * 0.10
  );

  return {
    auditId: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    realityAccuracyScore,
    realityConfidenceScore,
    realityFreshnessScore,
    realityDriftScore,
    realityReliabilityScore,
    overallRealityIndex: Math.min(100, Math.max(0, overallRealityIndex))
  };
}
