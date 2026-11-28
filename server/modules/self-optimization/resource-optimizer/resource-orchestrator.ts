import { getResourcePools, getCompetingInitiatives, ResourcePool, CompetingInitiative } from './resource-registry-engine.js';
import { simulateResourceAllocation, SimulationResult, AllocationPolicy } from './allocation-simulator-engine.js';
import { generateCapacityPlanningReport, CapacityPlanningReport } from './capacity-planning-engine.js';
import { auditAllocationGovernance, GovernanceReport } from './allocation-governance-watchdog.js';

export interface ComprehensiveOptimizerReport {
  timestamp: string;
  pools: ResourcePool[];
  rawInitiatives: CompetingInitiative[];
  currentPolicy: AllocationPolicy;
  simulation: SimulationResult;
  capacityPlanning: CapacityPlanningReport;
  governance: GovernanceReport;
}

export function generateResourceOptimizerReport(policy: AllocationPolicy): ComprehensiveOptimizerReport {
  const pools = getResourcePools();
  const rawInitiatives = getCompetingInitiatives();
  const simulation = simulateResourceAllocation(policy);
  const capacityPlanning = generateCapacityPlanningReport(policy);
  const governance = auditAllocationGovernance(simulation);

  return {
    timestamp: new Date().toISOString(),
    pools,
    rawInitiatives,
    currentPolicy: policy,
    simulation,
    capacityPlanning,
    governance
  };
}
