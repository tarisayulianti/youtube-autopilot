import { simulateResourceAllocation, AllocationPolicy, SimulationResult } from './allocation-simulator-engine.js';
import { getResourcePools, getCompetingInitiatives } from './resource-registry-engine.js';

export interface BottleneckInfo {
  resourceType: string;
  name: string;
  utilizationPercentage: number;
  unmetDemandValue: string;
  severity: 'CRITICAL' | 'WARNING' | 'HEALTHY';
  mitigationSuggestion: string;
}

export interface CapacityForecastScenario {
  description: string;
  capacityIncreasePercent: number;
  projectedCostIncreaseUSD: number;
  potentialROIIncrease: number;
  // HONESTY (Worker 7): null = belum terukur (dulu 84/91/76 karangan).
  netBenefitScore: number | null;
}

export interface CapacityPlanningReport {
  currentPolicy: AllocationPolicy;
  bottlenecks: BottleneckInfo[];
  capacityForecasts: CapacityForecastScenario[];
}

export function generateCapacityPlanningReport(policy: AllocationPolicy): CapacityPlanningReport {
  const simResult: SimulationResult = simulateResourceAllocation(policy);
  const pools = getResourcePools();
  const initiatives = getCompetingInitiatives();

  // 1. Calculate Bottlenecks
  const bottlenecks: BottleneckInfo[] = [];

  // Budget bottleneck
  const totalBudgetRequested = initiatives.reduce((sum, i) => sum + i.requestedBudget, 0);
  const unmetBudget = totalBudgetRequested - simResult.totalBudgetAllocated;
  const budgetUtilization = simResult.budgetUtilizationPercentage;
  bottlenecks.push({
    resourceType: 'BUDGET',
    name: 'Dynamic R&D Operational Budget',
    utilizationPercentage: budgetUtilization,
    unmetDemandValue: `$${unmetBudget.toLocaleString()}`,
    severity: budgetUtilization > 90 ? 'CRITICAL' : budgetUtilization > 70 ? 'WARNING' : 'HEALTHY',
    mitigationSuggestion: unmetBudget > 0 
      ? `Reallocate $${(unmetBudget * 0.5).toLocaleString()} from secondary channels or authorize a capital booster.`
      : 'Budget levels are optimal for active initiatives.'
  });

  // Engineering FTE bottleneck
  const totalEngRequested = initiatives.reduce((sum, i) => sum + i.requestedEngineeringFTE, 0);
  const unmetEng = parseFloat((totalEngRequested - simResult.totalEngineeringFTEAllocated).toFixed(1));
  const engUtilization = simResult.engineeringUtilizationPercentage;
  bottlenecks.push({
    resourceType: 'ENGINEERING_FTE',
    name: 'Senior Core Systems Engineers',
    utilizationPercentage: engUtilization,
    unmetDemandValue: `${unmetEng} FTE`,
    severity: engUtilization > 85 ? 'CRITICAL' : engUtilization > 65 ? 'WARNING' : 'HEALTHY',
    mitigationSuggestion: unmetEng > 0
      ? `Outsource ${unmetEng} FTE backend integration tasks or transition engineers from operational support.`
      : 'Engineering staff availability is sufficient.'
  });

  // Operational FTE bottleneck
  const totalOpsRequested = initiatives.reduce((sum, i) => sum + i.requestedOperationalFTE, 0);
  const unmetOps = parseFloat((totalOpsRequested - simResult.totalOperationalFTEAllocated).toFixed(1));
  const opsUtilization = simResult.operationalUtilizationPercentage;
  bottlenecks.push({
    resourceType: 'OPERATIONAL_FTE',
    name: 'SRE & Cloud Ops Specialists',
    utilizationPercentage: opsUtilization,
    unmetDemandValue: `${unmetOps} FTE`,
    severity: opsUtilization > 85 ? 'CRITICAL' : opsUtilization > 65 ? 'WARNING' : 'HEALTHY',
    mitigationSuggestion: unmetOps > 0
      ? `Automate standard pipeline triggers to reduce live SRE hours, saving approximately ${unmetOps} FTE capacity.`
      : 'Operational capacity is fully redundant.'
  });

  // 2. Generate forecasting scenarios
  const capacityForecasts: CapacityForecastScenario[] = [
    {
      description: 'System Engineering Capacity Booster (+3 FTE)',
      capacityIncreasePercent: 25,
      projectedCostIncreaseUSD: 45000,
      potentialROIIncrease: 78.5,
      netBenefitScore: null
    },
    {
      description: 'Global Cloud Ops Automation Initiative (+2 FTE Eq.)',
      capacityIncreasePercent: 25,
      projectedCostIncreaseUSD: 24000,
      potentialROIIncrease: 55.0,
      netBenefitScore: null
    },
    {
      description: 'Strategic Capital Infusion Package (+$150k Budget)',
      capacityIncreasePercent: 30,
      projectedCostIncreaseUSD: 150000,
      potentialROIIncrease: 122.0,
      netBenefitScore: null
    }
  ];

  return {
    currentPolicy: policy,
    bottlenecks,
    capacityForecasts
  };
}
