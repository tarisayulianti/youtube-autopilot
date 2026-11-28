import { analyzeChannelPerformance } from './channel-analyzer.js';
import { KPIComparison } from './strategy-db.js';

export interface ComprehensiveKPISet {
  period: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  comparisons: KPIComparison[];
  generatedAt: string;
}

// Perbandingan KPI vs periode sebelumnya.
// Sebelumnya nilai "previous" dikarang dari pembagi tetap (views/1.12,
// revenue/1.14, CTR-0.4, dst.) sehingga changePercentage dan trend selalu
// terlihat naik. Sekarang: tidak ada snapshot periode sebelumnya yang
// tersimpan di DB, jadi previousValue/changePercentage = null dan
// trend = 'UNKNOWN'. Hanya currentValue yang berasal dari data nyata.
// Bila performa channel null (data riwayat < 3 video usable) -> return null.
export function generateKPISet(period: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY' = 'MONTHLY'): ComprehensiveKPISet | null {
  const current = analyzeChannelPerformance(period);
  if (current === null) {
    return null;
  }

  // Tanpa data periode sebelumnya, tidak ada perbandingan yang jujur.
  const comparisons: KPIComparison[] = [
    { metric: 'Views', currentValue: current.views, previousValue: null, changePercentage: null, trend: 'UNKNOWN', unit: 'views' },
    { metric: 'Watch Time', currentValue: current.watchTimeHours, previousValue: null, changePercentage: null, trend: 'UNKNOWN', unit: 'hours' },
    { metric: 'Subscribers', currentValue: current.subscribersGained, previousValue: null, changePercentage: null, trend: 'UNKNOWN', unit: 'subs' },
    { metric: 'Revenue', currentValue: current.revenue, previousValue: null, changePercentage: null, trend: 'UNKNOWN', unit: 'USD' },
    { metric: 'RPM', currentValue: current.rpm, previousValue: null, changePercentage: null, trend: 'UNKNOWN', unit: 'USD' },
    { metric: 'CTR', currentValue: current.ctr, previousValue: null, changePercentage: null, trend: 'UNKNOWN', unit: '%' },
    { metric: 'Retention', currentValue: current.retention, previousValue: null, changePercentage: null, trend: 'UNKNOWN', unit: '%' },
    { metric: 'Impressions', currentValue: current.impressions, previousValue: null, changePercentage: null, trend: 'UNKNOWN', unit: 'impressions' }
  ];

  return {
    period,
    comparisons,
    generatedAt: new Date().toISOString()
  };
}
