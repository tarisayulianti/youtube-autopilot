import { EnterpriseSectorState, getEnterpriseState } from './enterprise-state-engine.js';
import { runSimulation, SimulationParameters } from './simulation-engine.js';

export interface ImpactForecast {
  metric: string;
  category: 'REVENUE' | 'PROFIT' | 'CAPACITY' | 'ENGINEERING' | 'CUSTOMER' | 'RISK' | 'GOVERNANCE';
  currentValue: number;
  simulatedValue: number;
  variancePercent: number;
  riskRating: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export function performImpactAnalysis(params: SimulationParameters): ImpactForecast[] {
  const current = getEnterpriseState();
  const sim = runSimulation(params).simulatedState;

  // 1. Revenue Forecast
  const revVar = ((sim.revenueMonthlyUSD - current.revenueMonthlyUSD) / current.revenueMonthlyUSD) * 100;
  const revRisk = revVar < -10 ? 'HIGH' : revVar < 0 ? 'MEDIUM' : 'LOW';

  // 2. Profit Forecast
  const curProfit = current.revenueMonthlyUSD - current.costsMonthlyUSD;
  const simProfit = sim.revenueMonthlyUSD - sim.costsMonthlyUSD;
  const profitVar = curProfit !== 0 ? ((simProfit - curProfit) / curProfit) * 100 : 0;
  const profitRisk = profitVar < -15 ? 'CRITICAL' : profitVar < 0 ? 'HIGH' : 'LOW';

  // 3. Operational Capacity
  const opCapVar = ((sim.operationalFTEAllocated - current.operationalFTEAllocated) / current.operationalFTEAllocated) * 100;
  const opRisk = opCapVar < -10 ? 'HIGH' : 'LOW';

  // 4. Engineering Load
  // Engineering load increases if demand increase > engineering capacity increase
  const engLoadVar = params.demandIncreasePercent - (params.capacityAdjustmentFTE * 10);
  const engRisk = engLoadVar > 30 ? 'CRITICAL' : engLoadVar > 15 ? 'HIGH' : 'MEDIUM';

  // 5. Customer Metrics (Conversion efficiency)
  const convVar = ((sim.conversionRatePercent - current.conversionRatePercent) / current.conversionRatePercent) * 100;
  const custRisk = convVar < -10 ? 'HIGH' : 'LOW';

  // 6. Risk (Based on system latency)
  const latencyVar = ((sim.infrastructureLatencyMS - current.infrastructureLatencyMS) / current.infrastructureLatencyMS) * 100;
  const riskRisk = sim.infrastructureLatencyMS > 300 ? 'CRITICAL' : sim.infrastructureLatencyMS > 200 ? 'HIGH' : 'LOW';

  // 7. Governance Compliance
  const govVar = ((sim.governanceScore - current.governanceScore) / current.governanceScore) * 100;
  const govRisk = sim.governanceScore < 75 ? 'CRITICAL' : sim.governanceScore < 85 ? 'HIGH' : 'LOW';

  return [
    {
      metric: 'Monthly Total Revenue',
      category: 'REVENUE',
      currentValue: current.revenueMonthlyUSD,
      simulatedValue: sim.revenueMonthlyUSD,
      variancePercent: Number(revVar.toFixed(1)),
      riskRating: revRisk
    },
    {
      metric: 'Monthly EBITDA / Net Profit margin',
      category: 'PROFIT',
      currentValue: curProfit,
      simulatedValue: simProfit,
      variancePercent: Number(profitVar.toFixed(1)),
      riskRating: profitRisk
    },
    {
      metric: 'Operational Resource Allocation',
      category: 'CAPACITY',
      currentValue: current.operationalFTEAllocated,
      simulatedValue: sim.operationalFTEAllocated,
      variancePercent: Number(opCapVar.toFixed(1)),
      riskRating: opRisk
    },
    {
      metric: 'Core Systems Engineering Allocation',
      category: 'ENGINEERING',
      currentValue: current.engineeringFTEAllocated,
      simulatedValue: sim.engineeringFTEAllocated,
      variancePercent: Number((((sim.engineeringFTEAllocated - current.engineeringFTEAllocated) / current.engineeringFTEAllocated) * 100).toFixed(1)),
      riskRating: engRisk
    },
    {
      metric: 'Acquisition Funnel Conversion Efficiency',
      category: 'CUSTOMER',
      currentValue: current.conversionRatePercent,
      simulatedValue: sim.conversionRatePercent,
      variancePercent: Number(convVar.toFixed(1)),
      riskRating: custRisk
    },
    {
      metric: 'Production Core Routing Latency',
      category: 'RISK',
      currentValue: current.infrastructureLatencyMS,
      simulatedValue: sim.infrastructureLatencyMS,
      variancePercent: Number(latencyVar.toFixed(1)),
      riskRating: riskRisk
    },
    {
      metric: 'Compliance Alignment & Governance Score',
      category: 'GOVERNANCE',
      currentValue: current.governanceScore,
      simulatedValue: sim.governanceScore,
      variancePercent: Number(govVar.toFixed(1)),
      riskRating: govRisk
    }
  ];
}
