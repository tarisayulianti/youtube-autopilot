export interface EnterpriseSectorState {
  revenueMonthlyUSD: number;
  costsMonthlyUSD: number;
  operationalFTEAllocated: number;
  operationalFTEMax: number;
  engineeringFTEAllocated: number;
  engineeringFTEMax: number;
  marketingFTEAllocated: number;
  marketingFTEMax: number;
  financeFTEAllocated: number;
  financeFTEMax: number;
  governanceScore: number; // 0 - 100
  infrastructureLatencyMS: number;
  conversionRatePercent: number;
}

const baselineState: EnterpriseSectorState = {
  revenueMonthlyUSD: 1450000,
  costsMonthlyUSD: 950000,
  operationalFTEAllocated: 7.0,
  operationalFTEMax: 8.0,
  engineeringFTEAllocated: 11.5,
  engineeringFTEMax: 12.0,
  marketingFTEAllocated: 3.0,
  marketingFTEMax: 6.0,
  financeFTEAllocated: 2.5,
  financeFTEMax: 4.0,
  governanceScore: 88,
  infrastructureLatencyMS: 124,
  conversionRatePercent: 2.8
};

export function getEnterpriseState(): EnterpriseSectorState {
  return { ...baselineState };
}
