import { GrowthForecast } from './strategy-db.js';

export interface LongTermForecast {
  period3Months: GrowthForecast;
  period6Months: GrowthForecast;
  period12Months: GrowthForecast;
  overallGrowthTrajectory: 'EXPONENTIAL' | 'STEADY' | 'PLATEAU' | 'VOLATILE';
  projectedChannelSize: string;
}

export function generateLongTermForecast(): LongTermForecast {
  return {
    period3Months: {
      forecastPeriod: '1_QUARTER',
      forecastedAt: new Date().toISOString(),
      expectedViews: { min: 3200000, expected: 3850000, max: 4400000 },
      expectedRevenue: { min: 15500, expected: 18600, max: 22000 },
      expectedSubscribers: { min: 38000, expected: 45000, max: 52000 },
      expectedRPM: 5.20,
      expectedWatchTimeHours: 195000,
      channelHealthScore: 92,
      confidenceLevel: 88
    },
    period6Months: {
      forecastPeriod: '1_QUARTER',
      forecastedAt: new Date().toISOString(),
      expectedViews: { min: 7200000, expected: 8900000, max: 10500000 },
      expectedRevenue: { min: 36000, expected: 44500, max: 53000 },
      expectedSubscribers: { min: 85000, expected: 102000, max: 120000 },
      expectedRPM: 5.60,
      expectedWatchTimeHours: 450000,
      channelHealthScore: 94,
      confidenceLevel: 84
    },
    period12Months: {
      forecastPeriod: '1_YEAR',
      forecastedAt: new Date().toISOString(),
      expectedViews: { min: 18000000, expected: 22500000, max: 28000000 },
      expectedRevenue: { min: 95000, expected: 122000, max: 155000 },
      expectedSubscribers: { min: 210000, expected: 260000, max: 320000 },
      expectedRPM: 6.10,
      expectedWatchTimeHours: 1150000,
      channelHealthScore: 96,
      confidenceLevel: 78
    },
    overallGrowthTrajectory: 'EXPONENTIAL',
    projectedChannelSize: 'Silver Play Button Tier (250k+ Subscribers, $120k+ ARR)'
  };
}
