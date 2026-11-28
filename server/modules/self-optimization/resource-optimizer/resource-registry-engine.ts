export type ResourceType = 'BUDGET' | 'ENGINEERING_FTE' | 'OPERATIONAL_FTE' | 'EXECUTION_PRIORITY';

export interface ResourcePool {
  resourceId: string;
  name: string;
  type: ResourceType;
  unit: string;
  totalCapacity: number;
  availableCapacity: number;
  costPerUnit: number;
}

export interface CompetingInitiative {
  initiativeId: string;
  name: string;
  description: string;
  originModule: string;
  roiScore: number; // Scale 1 - 100
  riskFactor: number; // Scale 0.0 - 1.0
  requestedBudget: number; // USD
  requestedEngineeringFTE: number; // FTE counts
  requestedOperationalFTE: number; // FTE counts
  status: 'PROPOSED' | 'APPROVED' | 'ACTIVE' | 'SUSPENDED';
}

const resourcePools: ResourcePool[] = [
  {
    resourceId: 'RES-BGT-01',
    name: 'Dynamic R&D Operational Budget',
    type: 'BUDGET',
    unit: 'USD',
    totalCapacity: 500000,
    availableCapacity: 500000,
    costPerUnit: 1.0
  },
  {
    resourceId: 'RES-ENG-01',
    name: 'Senior Core Systems Engineers',
    type: 'ENGINEERING_FTE',
    unit: 'FTE',
    totalCapacity: 12.0,
    availableCapacity: 12.0,
    costPerUnit: 15000 // monthly USD cost per FTE
  },
  {
    resourceId: 'RES-OPS-01',
    name: 'SRE & Cloud Ops Specialists',
    type: 'OPERATIONAL_FTE',
    unit: 'FTE',
    totalCapacity: 8.0,
    availableCapacity: 8.0,
    costPerUnit: 12000
  }
];

const competingInitiatives: CompetingInitiative[] = [
  {
    initiativeId: 'INIT-REV-25',
    name: 'Multi-Objective Pricing Boundary loops',
    description: 'Dynamic price adjustments and subscription elastic models.',
    originModule: 'M.25 Multi-Objective Engine',
    roiScore: 92,
    riskFactor: 0.35,
    requestedBudget: 120000,
    requestedEngineeringFTE: 3.5,
    requestedOperationalFTE: 2.0,
    status: 'ACTIVE'
  },
  {
    initiativeId: 'INIT-REV-26',
    name: 'LTV Decision Intelligence Predictor',
    description: 'Predictive customer churn mitigation pathways and alert sequences.',
    originModule: 'M.26 Decision Intelligence',
    roiScore: 88,
    riskFactor: 0.25,
    requestedBudget: 95000,
    requestedEngineeringFTE: 2.5,
    requestedOperationalFTE: 1.5,
    status: 'ACTIVE'
  },
  {
    initiativeId: 'INIT-SEC-19',
    name: 'Staging Sandbox Coupon Abuse Gate',
    description: 'Preventative checkout loophole verification structures.',
    originModule: 'M.19 Sandbox Security',
    roiScore: 78,
    riskFactor: 0.15,
    requestedBudget: 60000,
    requestedEngineeringFTE: 1.5,
    requestedOperationalFTE: 1.0,
    status: 'ACTIVE'
  },
  {
    initiativeId: 'INIT-LAT-15',
    name: 'Edge Static Payload Compression',
    description: 'Minimizing distribution pipeline delivery delays and buffers.',
    originModule: 'M.15 Edge Compression',
    roiScore: 75,
    riskFactor: 0.20,
    requestedBudget: 45000,
    requestedEngineeringFTE: 1.0,
    requestedOperationalFTE: 1.5,
    status: 'PROPOSED'
  },
  {
    initiativeId: 'INIT-SIM-10',
    name: 'Strategic Scenario Simulation',
    description: 'Deep predictive gaming models representing macroeconomic conditions.',
    originModule: 'M.10 Strategic Simulator',
    roiScore: 82,
    riskFactor: 0.40,
    requestedBudget: 110000,
    requestedEngineeringFTE: 2.0,
    requestedOperationalFTE: 1.0,
    status: 'PROPOSED'
  }
];

export function getResourcePools(): ResourcePool[] {
  return resourcePools;
}

export function getCompetingInitiatives(): CompetingInitiative[] {
  return competingInitiatives;
}
