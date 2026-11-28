import { getRealityDB, saveRealityDB } from './reality-db.js';
import { PredictionRecord, ActualOutcome, PredictionValidation } from './reality-types.js';

/**
 * Compare Prediction vs Actual outcome to compute granular errors and validation accuracies.
 * Error hanya dihitung untuk pasangan prediksi vs aktual yang keduanya tersedia;
 * metrik yang tidak tersedia = null (bukan 0 / bukan karangan).
 */
export function validatePrediction(pred: PredictionRecord, actual: ActualOutcome): PredictionValidation {
  const db = getRealityDB();

  // Get percentage difference; null bila salah satu sisi tidak tersedia.
  const calcError = (p: number, a: number | null): number | null => {
    if (a === null || a === undefined) return null;
    if (a === 0) return p === 0 ? 0 : 100;
    return parseFloat((Math.abs(p - a) / a * 100).toFixed(2));
  };

  const ctrError = calcError(pred.predictedCTR, actual.actualCTR);
  const retentionError = calcError(pred.predictedRetention, actual.actualRetention);
  const watchTimeError = calcError(pred.predictedWatchTime, actual.actualWatchTime);
  const subscriberError = calcError(pred.predictedSubscribers, actual.actualSubscribers);
  const viewsError = calcError(pred.predictedViews, actual.actualViews);

  // Tidak ada baseline validasi yang sah untuk confidence (angka 85 dulu
  // adalah baseline teoretis karangan) → null.
  const confidenceError: number | null = null;

  // average metric error rate — hanya dari error yang terukur.
  const measuredErrors = [ctrError, retentionError, watchTimeError, subscriberError, viewsError]
    .filter((e): e is number => e !== null);
  const averageError = measuredErrors.length > 0
    ? measuredErrors.reduce((a, b) => a + b, 0) / measuredErrors.length
    : null;
  const validationAccuracy = averageError === null
    ? null
    : parseFloat(Math.max(0, 100 - averageError).toFixed(2));

  // Determine reward/penalty thresholds (hanya bila akurasi terukur).
  let penaltyApplied = false;
  let rewardApplied = false;

  if (averageError !== null && averageError > 10) {
    penaltyApplied = true;
  } else if (validationAccuracy !== null && validationAccuracy >= 90) {
    rewardApplied = true;
  }

  // Prediction reliability matches confidence scaled by correctness index.
  const predictionReliability = validationAccuracy === null
    ? null
    : parseFloat(Math.min(100, Math.max(0, (pred.predictedConfidence * (validationAccuracy / 100)))).toFixed(2));

  const validation: PredictionValidation = {
    validationId: `val-${pred.predictionId}-${Date.now()}`,
    predictionId: pred.predictionId,
    timestamp: new Date().toISOString(),
    sourceModule: pred.sourceModule,
    ctrError,
    retentionError,
    watchTimeError,
    subscriberError,
    viewsError,
    confidenceError,
    validationAccuracy,
    predictionReliability,
    penaltyApplied,
    rewardApplied
  };

  db.prediction_validations.unshift(validation);
  if (db.prediction_validations.length > 100) {
    db.prediction_validations.pop();
  }

  saveRealityDB({ prediction_validations: db.prediction_validations });
  return validation;
}
