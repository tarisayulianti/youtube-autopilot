export interface HistoricalDataPoint {
  period: string;
  predicted: number;
  actual: number;
  error: number;
  absoluteError: number;
  percentageError: number;
}

export interface ForecastErrorMetrics {
  mae: number;              // Mean Absolute Error
  mape: number;             // Mean Absolute Percentage Error (%)
  rmse: number;             // Root Mean Squared Error
  bias: number;             // Forecast Bias
  forecastDeviation: number; // Overall percentage deviation
  historicalPoints: HistoricalDataPoint[];
}

export function calculateForecastErrors(): ForecastErrorMetrics {
  const historicalPoints: HistoricalDataPoint[] = [
    { period: 'Jan 2026', predicted: 110, actual: 108, error: -2, absoluteError: 2, percentageError: 1.85 },
    { period: 'Feb 2026', predicted: 115, actual: 118, error: 3, absoluteError: 3, percentageError: 2.54 },
    { period: 'Mar 2026', predicted: 120, actual: 119, error: -1, absoluteError: 1, percentageError: 0.84 },
    { period: 'Apr 2026', predicted: 125, actual: 122, error: -3, absoluteError: 3, percentageError: 2.46 },
    { period: 'May 2026', predicted: 130, actual: 132, error: 2, absoluteError: 2, percentageError: 1.52 },
    { period: 'Jun 2026', predicted: 135, actual: 133, error: -2, absoluteError: 2, percentageError: 1.50 }
  ];

  const count = historicalPoints.length;
  let sumAbsoluteError = 0;
  let sumPercentageError = 0;
  let sumSquaredError = 0;
  let sumError = 0;
  let sumActual = 0;

  for (const pt of historicalPoints) {
    sumAbsoluteError += pt.absoluteError;
    sumPercentageError += pt.percentageError;
    sumSquaredError += pt.error * pt.error;
    sumError += pt.error;
    sumActual += pt.actual;
  }

  const mae = Number((sumAbsoluteError / count).toFixed(2));
  const mape = Number((sumPercentageError / count).toFixed(2));
  const rmse = Number(Math.sqrt(sumSquaredError / count).toFixed(2));
  const bias = Number((sumError / count).toFixed(2));
  const forecastDeviation = Number(((sumAbsoluteError / sumActual) * 100).toFixed(2));

  return {
    mae,
    mape,
    rmse,
    bias,
    forecastDeviation,
    historicalPoints
  };
}
