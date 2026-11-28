import { getWeightTables, saveWeightTable, WeightTable } from './learning-db.js';
import { getPredictionComparisons } from './learning-db.js';

/**
 * WEIGHT OPTIMIZER
 * Automatically optimizes scoring weights based on historical correlation between predictions and actual performance.
 * Only affects future evaluations while preserving past evaluation records.
 */
export function optimizeScoringWeights(): WeightTable {
  const currentTables = getWeightTables();
  const latestTable = currentTables[currentTables.length - 1];
  const comparisons = getPredictionComparisons();

  if (comparisons.length < 2) {
    return latestTable;
  }

  // Calculate error levels for key drivers (CTR, Retention, Trend, SEO)
  let ctrErrorSum = 0;
  let retentionErrorSum = 0;
  let count = comparisons.length;

  for (const c of comparisons) {
    const ctrDiff = c.differences.find(d => d.metricName === 'ctr');
    const retentionDiff = c.differences.find(d => d.metricName === 'retention');
    if (ctrDiff) ctrErrorSum += ctrDiff.percentageError;
    if (retentionDiff) retentionErrorSum += retentionDiff.percentageError;
  }

  const avgCTRError = ctrErrorSum / count;
  const avgRetentionError = retentionErrorSum / count;

  // If CTR prediction is accurate, increase predictionScore weight slightly
  const newWeights = { ...latestTable.weights };

  if (avgCTRError < 10) {
    // High CTR accuracy -> increase predictionScore and CTR emphasis
    newWeights.predictionScore = Number(Math.min(0.25, newWeights.predictionScore + 0.01).toFixed(2));
    newWeights.seoScore = Number(Math.max(0.08, newWeights.seoScore - 0.01).toFixed(2));
  } else if (avgRetentionError < 10) {
    // High retention accuracy -> increase researchScore/confidence
    newWeights.confidenceScore = Number(Math.min(0.25, newWeights.confidenceScore + 0.01).toFixed(2));
    newWeights.noveltyScore = Number(Math.max(0.08, newWeights.noveltyScore - 0.01).toFixed(2));
  }

  // Normalize weights so sum = 1.0
  const sum = Object.values(newWeights).reduce((a, b) => a + b, 0);
  Object.keys(newWeights).forEach((key) => {
    (newWeights as any)[key] = Number(((newWeights as any)[key] / sum).toFixed(4));
  });

  const updatedTable: WeightTable = {
    version: latestTable.version + 1,
    updatedAt: new Date().toISOString(),
    weights: newWeights
  };

  saveWeightTable(updatedTable);
  console.log(`[SELF LEARNING] Scoring weights optimized -> Version ${updatedTable.version}`);
  return updatedTable;
}

export function getOptimalScoringWeights(): WeightTable {
  const currentTables = getWeightTables();
  return currentTables[currentTables.length - 1];
}
