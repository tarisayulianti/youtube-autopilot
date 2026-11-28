import { analyzeChannelPerformance } from './channel-analyzer.js';
import { KPIComparison } from './strategy-db.js';

export interface ComprehensiveKPISet {
  period: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  comparisons: KPIComparison[];
  generatedAt: string;
}

export function generateKPISet(period: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY' = 'MONTHLY'): ComprehensiveKPISet {
  const current = analyzeChannelPerformance(period);
  
  // Historical multipliers to simulate comparative periods
  const prevViews = Math.round(current.views / 1.12);
  const prevWatchTime = Math.round(current.watchTimeHours / 1.10);
  const prevSubs = Math.round(current.subscribersGained / 1.15);
  const prevRevenue = Math.round((current.revenue / 1.14) * 100) / 100;
  const prevRPM = Math.round((current.rpm / 1.05) * 100) / 100;
  const prevCTR = Math.round((current.ctr - 0.4) * 10) / 10;
  const prevRetention = Math.round((current.retention - 1.2) * 10) / 10;
  const prevImpressions = Math.round(current.impressions / 1.11);

  const calcChange = (curr: number, prev: number) => {
    if (!prev) return 0;
    return Math.round(((curr - prev) / prev) * 1000) / 10;
  };

  const getTrend = (pct: number): 'UP' | 'DOWN' | 'STABLE' => {
    if (pct > 1.0) return 'UP';
    if (pct < -1.0) return 'DOWN';
    return 'STABLE';
  };

  const comparisons: KPIComparison[] = [
    {
      metric: 'Views',
      currentValue: current.views,
      previousValue: prevViews,
      changePercentage: calcChange(current.views, prevViews),
      trend: getTrend(calcChange(current.views, prevViews)),
      unit: 'views'
    },
    {
      metric: 'Watch Time',
      currentValue: current.watchTimeHours,
      previousValue: prevWatchTime,
      changePercentage: calcChange(current.watchTimeHours, prevWatchTime),
      trend: getTrend(calcChange(current.watchTimeHours, prevWatchTime)),
      unit: 'hours'
    },
    {
      metric: 'Subscribers',
      currentValue: current.subscribersGained,
      previousValue: prevSubs,
      changePercentage: calcChange(current.subscribersGained, prevSubs),
      trend: getTrend(calcChange(current.subscribersGained, prevSubs)),
      unit: 'subs'
    },
    {
      metric: 'Revenue',
      currentValue: current.revenue,
      previousValue: prevRevenue,
      changePercentage: calcChange(current.revenue, prevRevenue),
      trend: getTrend(calcChange(current.revenue, prevRevenue)),
      unit: 'USD'
    },
    {
      metric: 'RPM',
      currentValue: current.rpm,
      previousValue: prevRPM,
      changePercentage: calcChange(current.rpm, prevRPM),
      trend: getTrend(calcChange(current.rpm, prevRPM)),
      unit: 'USD'
    },
    {
      metric: 'CTR',
      currentValue: current.ctr,
      previousValue: prevCTR,
      changePercentage: calcChange(current.ctr, prevCTR),
      trend: getTrend(calcChange(current.ctr, prevCTR)),
      unit: '%'
    },
    {
      metric: 'Retention',
      currentValue: current.retention,
      previousValue: prevRetention,
      changePercentage: calcChange(current.retention, prevRetention),
      trend: getTrend(calcChange(current.retention, prevRetention)),
      unit: '%'
    },
    {
      metric: 'Impressions',
      currentValue: current.impressions,
      previousValue: prevImpressions,
      changePercentage: calcChange(current.impressions, prevImpressions),
      trend: getTrend(calcChange(current.impressions, prevImpressions)),
      unit: 'impressions'
    }
  ];

  return {
    period,
    comparisons,
    generatedAt: new Date().toISOString()
  };
}
