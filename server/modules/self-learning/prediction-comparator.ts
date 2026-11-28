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

    // K4 (28 Nov 2026): DULU tiap metrik tanpa nilai prediksi memakai
    // fallback karangan (views 25000, CTR 8.5, retention 60, watchTime 8.5,
    // RPM 6.5, revenue 160, subs 300, comments 100, shares 250) — dan
    // likes/impressions membandingkan aktual dengan dirinya sendiri
    // (error 0 palsu). Sekarang: metrik tanpa prediksi dilewati — tidak ada
    // perbandingan tanpa kedua sisi yang nyata.
    const differences: MetricDifference[] = [];
    const pushDiff = (metricName: string, predicted: number | undefined | null, actual: number) => {
      if (predicted === undefined || predicted === null) return;
      differences.push(calculateMetricDifference(metricName, predicted, actual));
    };
    pushDiff('views', pred.expectedViews?.expected, actual.views);
    pushDiff('ctr', pred.expectedCTR?.expected, actual.ctr);
    pushDiff('retention', pred.expectedRetention?.expected, actual.retention);
    pushDiff('watchTime', pred.expectedWatchTime?.expected, actual.averageWatchTime);
    pushDiff('rpm', pred.expectedRPM, actual.rpm);
    pushDiff('revenue', pred.expectedRevenue?.expected, actual.revenue);
    pushDiff('subscribers', pred.expectedSubscriberGrowth?.expected, actual.subscribers);
    pushDiff('comments', pred.expectedComments?.expected, actual.comments);
    pushDiff('shares', pred.expectedShares?.expected, actual.shares);
    if (pred.expectedEngagement?.expected && pred.expectedViews?.expected) {
      pushDiff('likes', pred.expectedViews.expected * (pred.expectedEngagement.expected / 200), actual.likes);
    }
    if (pred.expectedViews?.expected) {
      pushDiff('impressions', pred.expectedViews.expected / 0.08, actual.impressions);
    }

    if (differences.length === 0) continue;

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
