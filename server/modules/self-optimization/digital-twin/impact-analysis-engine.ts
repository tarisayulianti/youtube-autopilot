import { EnterpriseSectorState, getEnterpriseState } from './enterprise-state-engine.js';
import { runSimulation, SimulationParameters } from './simulation-engine.js';

export interface ImpactForecast {
  metric: string;
  category: 'REVENUE' | 'PROFIT' | 'CAPACITY' | 'ENGINEERING' | 'CUSTOMER' | 'RISK' | 'GOVERNANCE';
  // null = baseline/simulasi belum terukur, dampak tidak dapat dihitung.
  currentValue: number | null;
  simulatedValue: number | null;
  variancePercent: number | null;
  // UNKNOWN = risiko tidak dapat dinilai karena nilainya belum terukur.
  riskRating: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'UNKNOWN';
}

export function performImpactAnalysis(params: SimulationParameters): ImpactForecast[] {
  const current = getEnterpriseState();
  const sim = runSimulation(params).simulatedState;

  // NULL-GUARD: tanpa baseline/simulasi terukur, varians & risiko
  // tidak dapat dihitung — null / UNKNOWN (bukan 0% / LOW palsu).
  // Pengecualian: beban engineering murni dari parameter (bukan state).
  const variance = (s: number | null, c: number | null): number | null =>
    s !== null && c !== null && c !== 0 ? ((s - c) / c) * 100 : null;

  // 1. Revenue Forecast
  const revVar = variance(sim.revenueMonthlyUSD, current.revenueMonthlyUSD);
  const revRisk = revVar === null ? 'UNKNOWN' : revVar < -10 ? 'HIGH' : revVar < 0 ? 'MEDIUM' : 'LOW';

  // 2. Profit Forecast
  const curProfit = current.revenueMonthlyUSD !== null && current.costsMonthlyUSD !== null
    ? current.revenueMonthlyUSD - current.costsMonthlyUSD : null;
  const simProfit = sim.revenueMonthlyUSD !== null && sim.costsMonthlyUSD !== null
    ? sim.revenueMonthlyUSD - sim.costsMonthlyUSD : null;
  const profitVar = variance(simProfit, curProfit);
  const profitRisk = profitVar === null ? 'UNKNOWN' : profitVar < -15 ? 'CRITICAL' : profitVar < 0 ? 'HIGH' : 'LOW';

  // 3. Operational Capacity
  const opCapVar = variance(sim.operationalFTEAllocated, current.operationalFTEAllocated);
  const opRisk = opCapVar === null ? 'UNKNOWN' : opCapVar < -10 ? 'HIGH' : 'LOW';

  // 4. Engineering Load
  // Engineering load increases if demand increase > engineering capacity increase
  // SISA 2d: risiko ini DULU dihitung murni dari parameter slider
  // (demand - kapasitas*10) sehingga dari NOL data baseline pun keluar
  // "MEDIUM/HIGH/CRITICAL" — angka yang tampil sebagai data padahal
  // tidak ada sinyal. Tanpa baseline engineering yang terukur, risiko
  // = UNKNOWN ("Belum ada data").
  const engBaselineMeasured =
    current.engineeringFTEAllocated !== null && sim.engineeringFTEAllocated !== null;
  const engLoadVar = params.demandIncreasePercent - (params.capacityAdjustmentFTE * 10);
  const engRisk = !engBaselineMeasured
    ? 'UNKNOWN'
    : engLoadVar > 30 ? 'CRITICAL' : engLoadVar > 15 ? 'HIGH' : 'MEDIUM';

  // 5. Customer Metrics (Conversion efficiency)
  const convVar = variance(sim.conversionRatePercent, current.conversionRatePercent);
  const custRisk = convVar === null ? 'UNKNOWN' : convVar < -10 ? 'HIGH' : 'LOW';

  // 6. Risk (Based on system latency)
  const latencyVar = variance(sim.infrastructureLatencyMS, current.infrastructureLatencyMS);
  const riskRisk = sim.infrastructureLatencyMS === null
    ? 'UNKNOWN'
    : sim.infrastructureLatencyMS > 300 ? 'CRITICAL' : sim.infrastructureLatencyMS > 200 ? 'HIGH' : 'LOW';

  // 7. Governance Compliance
  const govVar = variance(sim.governanceScore, current.governanceScore);
  const govRisk = sim.governanceScore === null
    ? 'UNKNOWN'
    : sim.governanceScore < 75 ? 'CRITICAL' : sim.governanceScore < 85 ? 'HIGH' : 'LOW';

  const engCapVar = variance(sim.engineeringFTEAllocated, current.engineeringFTEAllocated);

  return [
    {
      metric: 'Monthly Total Revenue',
      category: 'REVENUE',
      currentValue: current.revenueMonthlyUSD,
      simulatedValue: sim.revenueMonthlyUSD,
      variancePercent: revVar !== null ? Number(revVar.toFixed(1)) : null,
      riskRating: revRisk
    },
    {
      metric: 'Monthly EBITDA / Net Profit margin',
      category: 'PROFIT',
      currentValue: curProfit,
      simulatedValue: simProfit,
      variancePercent: profitVar !== null ? Number(profitVar.toFixed(1)) : null,
      riskRating: profitRisk
    },
    {
      metric: 'Operational Resource Allocation',
      category: 'CAPACITY',
      currentValue: current.operationalFTEAllocated,
      simulatedValue: sim.operationalFTEAllocated,
      variancePercent: opCapVar !== null ? Number(opCapVar.toFixed(1)) : null,
      riskRating: opRisk
    },
    {
      metric: 'Core Systems Engineering Allocation',
      category: 'ENGINEERING',
      currentValue: current.engineeringFTEAllocated,
      simulatedValue: sim.engineeringFTEAllocated,
      variancePercent: engCapVar !== null ? Number(engCapVar.toFixed(1)) : null,
      riskRating: engRisk
    },
    {
      metric: 'Acquisition Funnel Conversion Efficiency',
      category: 'CUSTOMER',
      currentValue: current.conversionRatePercent,
      simulatedValue: sim.conversionRatePercent,
      variancePercent: convVar !== null ? Number(convVar.toFixed(1)) : null,
      riskRating: custRisk
    },
    {
      metric: 'Production Core Routing Latency',
      category: 'RISK',
      currentValue: current.infrastructureLatencyMS,
      simulatedValue: sim.infrastructureLatencyMS,
      variancePercent: latencyVar !== null ? Number(latencyVar.toFixed(1)) : null,
      riskRating: riskRisk
    },
    {
      metric: 'Compliance Alignment & Governance Score',
      category: 'GOVERNANCE',
      currentValue: current.governanceScore,
      simulatedValue: sim.governanceScore,
      variancePercent: govVar !== null ? Number(govVar.toFixed(1)) : null,
      riskRating: govRisk
    }
  ];
}
