import { getPredictionComparisons } from './learning-db.js';

export interface ConfidenceCalibrationResult {
  calibrationMultiplier: number; // e.g. 0.95 or 1.05
  confidenceOffset: number; // e.g. -3.5 or +2.0
  reasoning: string;
  calibratedAt: string;
}

/**
 * CONFIDENCE CALIBRATOR
 * Dynamically adjusts confidence scaling factors based on historical prediction error rates.
 */
export function calibrateConfidenceModel(): ConfidenceCalibrationResult {
  const comparisons = getPredictionComparisons();

  if (comparisons.length === 0) {
    return {
      calibrationMultiplier: 1.0,
      confidenceOffset: 0.0,
      reasoning: 'Baseline calibration. Insufficient historical comparison data.',
      calibratedAt: new Date().toISOString()
    };
  }

  const avgAccuracy = comparisons.reduce((sum, c) => sum + c.overallAccuracyScore, 0) / comparisons.length;

  let multiplier = 1.0;
  let offset = 0.0;
  let reasoning = '';

  if (avgAccuracy < 80) {
    multiplier = 0.90;
    offset = -5.0;
    reasoning = `Prediction error is above target (Accuracy: ${avgAccuracy.toFixed(1)}%). Lowering confidence score baseline by 5.0 points.`;
  } else if (avgAccuracy >= 92) {
    multiplier = 1.05;
    offset = +3.0;
    reasoning = `High prediction accuracy maintained (${avgAccuracy.toFixed(1)}%). Boosting confidence score baseline by +3.0 points.`;
  } else {
    multiplier = 1.0;
    offset = 0.0;
    reasoning = `Prediction accuracy is stable (${avgAccuracy.toFixed(1)}%). Maintaining baseline confidence calibration.`;
  }

  return {
    calibrationMultiplier: Number(multiplier.toFixed(2)),
    confidenceOffset: Number(offset.toFixed(1)),
    reasoning,
    calibratedAt: new Date().toISOString()
  };
}
