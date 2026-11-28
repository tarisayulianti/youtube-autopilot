export interface KPIComparison {
  kpiId: string;
  name: string;
  category: string;
  predictedValue: number;
  observedValue: number;
  unit: string;
  variance: number; // percentage difference
  varianceStatus: 'ACHIEVED' | 'UNDERPERFORMING' | 'OVERACHIEVED';
  confidenceScore: number; // 0-100
}

export function getKPIComparisons(): KPIComparison[] {
  return [
    {
      kpiId: 'KPI-01',
      name: 'Ad Revenue Optimization Index',
      category: 'REVENUE',
      predictedValue: 124.5,
      observedValue: 122.3,
      unit: 'k USD',
      variance: -1.77,
      varianceStatus: 'ACHIEVED',
      confidenceScore: 94
    },
    {
      kpiId: 'KPI-02',
      name: 'Subscription Conversion Margin',
      category: 'CONVERSION',
      predictedValue: 3.85,
      observedValue: 3.92,
      unit: '%',
      variance: 1.82,
      varianceStatus: 'OVERACHIEVED',
      confidenceScore: 89
    },
    {
      kpiId: 'KPI-03',
      name: 'In-App CTR Velocity',
      category: 'ENGAGEMENT',
      predictedValue: 4.20,
      observedValue: 3.95,
      unit: '%',
      variance: -5.95,
      varianceStatus: 'ACHIEVED',
      confidenceScore: 92
    },
    {
      kpiId: 'KPI-04',
      name: 'Cost Per Acquisition (CPA)',
      category: 'EFFICIENCY',
      predictedValue: 12.50,
      observedValue: 13.10,
      unit: 'USD',
      variance: 4.80, // higher cost is underperforming in efficiency terms
      varianceStatus: 'UNDERPERFORMING',
      confidenceScore: 95
    },
    {
      kpiId: 'KPI-05',
      name: 'User Retention Lifetime Index',
      category: 'RETENTION',
      predictedValue: 48.2,
      observedValue: 49.0,
      unit: '%',
      variance: 1.66,
      varianceStatus: 'ACHIEVED',
      confidenceScore: 91
    }
  ];
}
