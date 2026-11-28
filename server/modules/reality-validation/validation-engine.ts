import { getRealityDB, saveRealityDB } from './reality-db.js';
import { PredictionRecord, ActualOutcome, PredictionValidation } from './reality-types.js';

/**
 * Compare Prediction vs Actual outcome to compute granular errors and validation accuracies
 */
export function validatePrediction(pred: PredictionRecord, actual: ActualOutcome): PredictionValidation {
  const db = getRealityDB();

  // Get percentage difference
  const calcError = (p: number, a: number) => {
    if (a === 0) return p === 0 ? 0 : 100;
    return parseFloat((Math.abs(p - a) / a * 100).toFixed(2));
  };

  const ctrError = calcError(pred.predictedCTR, actual.actualCTR);
  const retentionError = calcError(pred.predictedRetention, actual.actualRetention);
  const watchTimeError = calcError(pred.predictedWatchTime, actual.actualWatchTime);
  const subscriberError = calcError(pred.predictedSubscribers, actual.actualSubscribers);
  const viewsError = calcError(pred.predictedViews, actual.actualViews);
  
  const confidenceError = parseFloat(Math.abs(pred.predictedConfidence - 85).toFixed(2)); // theoretical model validation baseline

  // average metric error rate
  const averageError = (ctrError + retentionError + watchTimeError + subscriberError + viewsError) / 5;
  const validationAccuracy = parseFloat(Math.max(0, 100 - averageError).toFixed(2));

  // Determine reward/penalty thresholds
  let penaltyApplied = false;
  let rewardApplied = false;

  if (averageError > 10) {
    penaltyApplied = true;
  } else if (validationAccuracy >= 90) {
    rewardApplied = true;
  }

  // Prediction reliability matches confidence scaled by correctness index
  const predictionReliability = parseFloat(Math.min(100, Math.max(0, (pred.predictedConfidence * (validationAccuracy / 100)))).toFixed(2));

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
