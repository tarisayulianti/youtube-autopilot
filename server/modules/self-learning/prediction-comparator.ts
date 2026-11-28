import { getActualMetrics, getPredictionComparisons, savePredictionComparison, PredictionComparison, MetricDifference } from './learning-db.js';
import { getDecisionResults } from '../decision-engine/decision-db.js';

/**
 * PREDICTION COMPARATOR
 * Compares prediction vs actual for every metric and calculates error statistics.
 */
export function comparePredictionsWithActuals(): PredictionComparison[] {
  const actuals = getActualMetrics();
  const decisionResults = getDecisionResults();

  const comparisons: PredictionComparison[] = [];

  for (const actual of actuals) {
    const decision = decisionResults.find(d => d.candidateId === actual.candidateId);
    if (!decision || !decision.prediction) continue;

    const pred = decision.prediction;

    const differences: MetricDifference[] = [
      calculateMetricDifference('views', pred.expectedViews?.expected || 25000, actual.views),
      calculateMetricDifference('ctr', pred.expectedCTR?.expected || 8.5, actual.ctr),
      calculateMetricDifference('retention', pred.expectedRetention?.expected || 60.0, actual.retention),
      calculateMetricDifference('watchTime', pred.expectedWatchTime?.expected || 8.5, actual.averageWatchTime),
      calculateMetricDifference('rpm', pred.expectedRPM || 6.5, actual.rpm),
      calculateMetricDifference('revenue', pred.expectedRevenue?.expected || 160.0, actual.revenue),
      calculateMetricDifference('subscribers', pred.expectedSubscriberGrowth?.expected || 300, actual.subscribers),
      calculateMetricDifference('likes', pred.expectedEngagement?.expected ? (pred.expectedViews.expected * (pred.expectedEngagement.expected / 200)) : actual.likes, actual.likes),
      calculateMetricDifference('comments', pred.expectedComments?.expected || 100, actual.comments),
      calculateMetricDifference('shares', pred.expectedShares?.expected || 250, actual.shares),
      calculateMetricDifference('impressions', pred.expectedViews?.expected ? (pred.expectedViews.expected / 0.08) : actual.impressions, actual.impressions)
    ];

    // Compute average percentage error across metrics
    const avgPercentageError = differences.reduce((sum, d) => sum + d.percentageError, 0) / differences.length;
    const overallAccuracyScore = Math.max(0, Math.min(100, Number((100 - avgPercentageError).toFixed(1))));

    const comparison: PredictionComparison = {
      candidateId: actual.candidateId,
      comparedAt: new Date().toISOString(),
      differences,
      overallAccuracyScore
    };

    savePredictionComparison(comparison);
    comparisons.push(comparison);
  }

  return comparisons;
}

function calculateMetricDifference(metricName: string, predicted: number, actual: number): MetricDifference {
  const absError = Math.abs(predicted - actual);
  const relError = actual !== 0 ? absError / actual : 0;
  const pctError = Number((relError * 100).toFixed(2));

  return {
    metricName,
    predicted: Number(predicted.toFixed(2)),
    actual: Number(actual.toFixed(2)),
    absoluteError: Number(absError.toFixed(2)),
    relativeError: Number(relError.toFixed(4)),
    percentageError: Math.min(100, pctError)
  };
}

/**
 * Calculates moving average error across all comparisons
 */
export function getMovingErrorAverage(): { metricName: string; averagePercentageError: number }[] {
  const comparisons = getPredictionComparisons();
  if (comparisons.length === 0) return [];

  const metricsMap: Record<string, number[]> = {};

  for (const comp of comparisons) {
    for (const diff of comp.differences) {
      if (!metricsMap[diff.metricName]) metricsMap[diff.metricName] = [];
      metricsMap[diff.metricName].push(diff.percentageError);
    }
  }

  return Object.keys(metricsMap).map(metricName => {
    const list = metricsMap[metricName];
    const avg = list.reduce((a, b) => a + b, 0) / list.length;
    return {
      metricName,
      averagePercentageError: Number(avg.toFixed(2))
    };
  });
}
