export interface ROIPoint {
  month: string;
  baselineRevenue: number;   // In thousands of USD
  projectedRevenue: number;  // In thousands of USD
  cumulativeGains: number;   // In thousands of USD
  safeguardImpedance: number;// Safety throttle margin
}

export interface ROISummary {
  totalEstimatedGain: number; // In thousands of USD
  paybackPeriodDays: number;
  compositeROI: number;       // Percentage
}

export interface StrategicROIForecast {
  chartData: ROIPoint[];
  summary: ROISummary;
}

export function calculateStrategicROIForecast(): StrategicROIForecast {
  const months = ['Jul 26', 'Aug 26', 'Sep 26', 'Oct 26', 'Nov 26', 'Dec 26'];
  const baselineRevenue = [1200, 1220, 1240, 1250, 1270, 1290]; // K USD
  const ProjectedMultiplier = [1.02, 1.05, 1.09, 1.14, 1.20, 1.25]; // compounding gains
  
  const chartData: ROIPoint[] = months.map((m, index) => {
    const base = baselineRevenue[index];
    const proj = Math.round(base * ProjectedMultiplier[index]);
    const gain = proj - base;
    return {
      month: m,
      baselineRevenue: base,
      projectedRevenue: proj,
      cumulativeGains: gain,
      safeguardImpedance: Math.round(5 + index * 1.5)
    };
  });

  const totalEstimatedGain = chartData.reduce((acc, curr) => acc + curr.cumulativeGains, 0);

  return {
    chartData,
    summary: {
      totalEstimatedGain,
      paybackPeriodDays: 45,
      compositeROI: 245
    }
  };
}
