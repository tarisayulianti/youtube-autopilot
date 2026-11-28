import { GrowthForecast, saveStrategicForecast } from './strategy-db.js';
import { analyzeChannelPerformance } from './channel-analyzer.js';

export function generateGrowthForecast(period: '1_WEEK' | '1_MONTH' | '1_QUARTER' | '1_YEAR' = '1_MONTH'): GrowthForecast {
  const current = analyzeChannelPerformance('MONTHLY');
  
  let multiplier = 1.12; // 12% growth base assumption
  let durationFactor = 1.0;

  if (period === '1_WEEK') {
    multiplier = 1.03;
    durationFactor = 0.25;
  } else if (period === '1_QUARTER') {
    multiplier = 1.35;
    durationFactor = 3.0;
  } else if (period === '1_YEAR') {
    multiplier = 2.40;
    durationFactor = 12.0;
  }

  const expViews = Math.round(current.views * durationFactor * multiplier);
  const expRev = Math.round(current.revenue * durationFactor * multiplier * 100) / 100;
  const expSubs = Math.round(current.subscribersGained * durationFactor * multiplier);
  const expWatchHours = Math.round(current.watchTimeHours * durationFactor * multiplier);

  const forecast: GrowthForecast = {
    forecastPeriod: period,
    forecastedAt: new Date().toISOString(),
    expectedViews: {
      min: Math.round(expViews * 0.88),
      expected: expViews,
      max: Math.round(expViews * 1.15)
    },
    expectedRevenue: {
      min: Math.round(expRev * 0.85 * 100) / 100,
      expected: expRev,
      max: Math.round(expRev * 1.20 * 100) / 100
    },
    expectedSubscribers: {
      min: Math.round(expSubs * 0.90),
      expected: expSubs,
      max: Math.round(expSubs * 1.18)
    },
    expectedRPM: Math.round((current.rpm * 1.04) * 100) / 100,
    expectedWatchTimeHours: expWatchHours,
    channelHealthScore: 94,
    confidenceLevel: 89
  };

  saveStrategicForecast(forecast);

  return forecast;
}
