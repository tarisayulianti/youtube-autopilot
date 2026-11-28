export interface StrategicInitiative {
  id: string;
  name: string;
  description: string;
  tier: 'TIER_1' | 'TIER_2' | 'TIER_3';
  dependencies: string[]; // List of initiative IDs
  impactArea: string;
}

export function mapInitiativeDependencies(): StrategicInitiative[] {
  return [
    {
      id: 'INIT-M1-DRYRUN',
      name: 'Advisory Sandbox Simulation Engine',
      description: 'Establish secure non-mutating sandbox runner for hyperparameter testing.',
      tier: 'TIER_1',
      dependencies: [],
      impactArea: 'Risk & Simulation'
    },
    {
      id: 'INIT-M2-CONSISTENCY',
      name: 'Global Reconciliation Validator',
      description: 'Reconcile multi-channel outputs to eliminate logic contradictions.',
      tier: 'TIER_1',
      dependencies: [],
      impactArea: 'Compliance'
    },
    {
      id: 'INIT-M3-GOVERNANCE',
      name: 'Human-in-the-Loop Gateway',
      description: 'Integrate physical confirmation gates for high-leverage advisory outcomes.',
      tier: 'TIER_1',
      dependencies: ['INIT-M2-CONSISTENCY'],
      impactArea: 'Governance'
    },
    {
      id: 'INIT-M4-ORCHESTRATION',
      name: 'Unified Self-Optimization Core',
      description: 'Synthesize sub-modules into a continuous advisory loop.',
      tier: 'TIER_2',
      dependencies: ['INIT-M1-DRYRUN', 'INIT-M3-GOVERNANCE'],
      impactArea: 'Core Architecture'
    },
    {
      id: 'INIT-M5-AUTONOMY',
      name: 'Autonomous Strategy Synthesis Layer',
      description: 'Self-adjust optimization goals based on long-term continuous feedback.',
      tier: 'TIER_3',
      dependencies: ['INIT-M4-ORCHESTRATION'],
      impactArea: 'Sovereignty'
    }
  ];
}
