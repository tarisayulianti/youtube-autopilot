import { GrowthForecast, saveStrategicForecast } from './strategy-db.js';
import { analyzeChannelPerformance } from './channel-analyzer.js';

// Proyeksi pertumbuhan dari performa channel NYATA (analyzeChannelPerformance).
// Bila performa channel null (data riwayat < 3 video usable) -> return null
// dan TIDAK menyimpan forecast apa pun.
// Multiplier di bawah ini adalah ASUMSI MODEL yang dinyatakan eksplisit,
// bukan hasil pengukuran: 1.03/minggu, 1.12/bulan, 1.35/kuartal, 2.40/tahun.
// Rentang min/max (0.88–1.15 views, dst.) juga asumsi model yang sama.
// channelHealthScore dan confidenceLevel = null: tidak ada dasar hitung
// yang jujur (sebelumnya hardcode 94 dan 89).
// Revenue/subscriber/RPM diproyeksikan null karena basisnya (revenue,
// subscriber, RPM saat ini) juga null — tidak ada data revenue/subscriber
// di mana pun.
export function generateGrowthForecast(period: '1_WEEK' | '1_MONTH' | '1_QUARTER' | '1_YEAR' = '1_MONTH'): GrowthForecast | null {
  const current = analyzeChannelPerformance('MONTHLY');
  if (current === null) {
    return null;
  }

  // ASUMSI MODEL (bukan pengukuran): faktor pertumbuhan per periode.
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
  const expWatchHours = Math.round(current.watchTimeHours * durationFactor * multiplier);

  const forecast: GrowthForecast = {
    forecastPeriod: period,
    forecastedAt: new Date().toISOString(),
    expectedViews: {
      min: Math.round(expViews * 0.88),
      expected: expViews,
      max: Math.round(expViews * 1.15)
    },
    // null: basis revenue saat ini null (tidak ada data revenue).
    expectedRevenue: { min: null, expected: null, max: null },
    // null: basis subscriber saat ini null (tidak ada riwayat subscriber).
    expectedSubscribers: { min: null, expected: null, max: null },
    expectedRPM: null, // basis RPM saat ini null (tidak ada data revenue)
    expectedWatchTimeHours: expWatchHours,
    channelHealthScore: null, // tidak ada dasar hitung yang jujur
    confidenceLevel: null // tidak ada dasar hitung yang jujur
  };

  saveStrategicForecast(forecast);

  return forecast;
}
