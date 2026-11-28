import { getRealityDB, saveRealityDB } from './reality-db.js';
import { PredictionRecord } from './reality-types.js';

/**
 * Register a prediction record in the system
 */
export function registerPrediction(
  sourceModule: PredictionRecord['sourceModule'],
  predictedCTR: number,
  predictedRetention: number,
  predictedWatchTime: number,
  predictedSubscribers: number,
  predictedViews: number,
  predictedConfidence: number,
  metadata?: Record<string, any>
): PredictionRecord {
  const db = getRealityDB();

  const prediction: PredictionRecord = {
    predictionId: `pred-${sourceModule.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    sourceModule,
    timestamp: new Date().toISOString(),
    predictedCTR,
    predictedRetention,
    predictedWatchTime,
    predictedSubscribers,
    predictedViews,
    predictedConfidence,
    predictionMetadata: metadata
  };

  db.prediction_records.unshift(prediction);
  
  // Cap prediction list size
  if (db.prediction_records.length > 100) {
    db.prediction_records.pop();
  }

  saveRealityDB({ prediction_records: db.prediction_records });
  return prediction;
}

/**
 * Helper to get active predictions needing outcome audits
 */
export function getPendingPredictions(): PredictionRecord[] {
  const db = getRealityDB();
  return db.prediction_records;
}
