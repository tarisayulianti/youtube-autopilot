import { ForecastHistoryRecord, ForecastPeriodProjection, saveForecastRecord } from './business-db.js';

export function generateBusinessForecasts(): ForecastHistoryRecord {
  const forecastedAt = new Date().toISOString();

  const projections: ForecastPeriodProjection[] = [
    {
      days: 7,
      periodLabel: '7_DAYS',
      forecastedAt,
      revenue: { bestCase: 1800, expected: 1500, worstCase: 1200 },
      views: { bestCase: 320000, expected: 280000, worstCase: 240000 },
      subscribers: { bestCase: 6000, expected: 4800, worstCase: 3500 },
      profit: { bestCase: 1600, expected: 1320, worstCase: 1050 },
      expectedRPM: 5.35,
      expectedCTR: 8.2,
      expectedRetention: 55.0,
      confidenceIntervalPct: 95.0
    },
    {
      days: 30,
      periodLabel: '30_DAYS',
      forecastedAt,
      revenue: { bestCase: 8500, expected: 7200, worstCase: 5800 },
      views: { bestCase: 1500000, expected: 1300000, worstCase: 1000000 },
      subscribers: { bestCase: 28000, expected: 22000, worstCase: 16000 },
      profit: { bestCase: 7600, expected: 6300, worstCase: 4900 },
      expectedRPM: 5.54,
      expectedCTR: 8.5,
      expectedRetention: 56.5,
      confidenceIntervalPct: 92.5
    },
    {
      days: 90,
      periodLabel: '90_DAYS',
      forecastedAt,
      revenue: { bestCase: 28000, expected: 24000, worstCase: 18000 },
      views: { bestCase: 5000000, expected: 4200000, worstCase: 3200000 },
      subscribers: { bestCase: 85000, expected: 70000, worstCase: 50000 },
      profit: { bestCase: 25000, expected: 21200, worstCase: 15500 },
      expectedRPM: 5.71,
      expectedCTR: 8.8,
      expectedRetention: 58.0,
      confidenceIntervalPct: 88.0
    },
    {
      days: 180,
      periodLabel: '180_DAYS',
      forecastedAt,
      revenue: { bestCase: 65000, expected: 54000, worstCase: 40000 },
      views: { bestCase: 11000000, expected: 9200000, worstCase: 7000000 },
      subscribers: { bestCase: 180000, expected: 145000, worstCase: 110000 },
      profit: { bestCase: 58000, expected: 47600, worstCase: 34500 },
      expectedRPM: 5.87,
      expectedCTR: 9.0,
      expectedRetention: 59.5,
      confidenceIntervalPct: 85.0
    },
    {
      days: 365,
      periodLabel: '365_DAYS',
      forecastedAt,
      revenue: { bestCase: 150000, expected: 120000, worstCase: 85000 },
      views: { bestCase: 25000000, expected: 20000000, worstCase: 14000000 },
      subscribers: { bestCase: 420000, expected: 320000, worstCase: 220000 },
      profit: { bestCase: 135000, expected: 106000, worstCase: 73000 },
      expectedRPM: 6.00,
      expectedCTR: 9.2,
      expectedRetention: 60.0,
      confidenceIntervalPct: 80.0
    }
  ];

  const record: ForecastHistoryRecord = {
    id: `fct-${Date.now()}`,
    forecastedAt,
    projections
  };

  saveForecastRecord(record);
  return record;
}
