import { getRevenueDB } from './revenue-db.js';
import { RevenueForecast } from './revenue-types.js';

export interface ForecastMetricsSummary {
  forecasts: RevenueForecast[];
  weightedConfidencePercent: number;
}

export function compileForecastEngine(): ForecastMetricsSummary {
  const db = getRevenueDB();
  
  const totalAccScore = db.forecasts.reduce((sum, f) => sum + f.forecastAccuracyScore, 0);
  const weightedConfidencePercent = db.forecasts.length > 0 
    ? Math.round(totalAccScore / db.forecasts.length) 
    : 95;

  return {
    forecasts: db.forecasts,
    weightedConfidencePercent
  };
}
