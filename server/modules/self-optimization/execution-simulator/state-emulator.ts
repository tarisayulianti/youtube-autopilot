export interface ModuleEmulatedState {
  moduleId: string;
  moduleName: string;
  status: 'IDLE' | 'RUNNING' | 'COMPLETED' | 'WARNING' | 'FAILED';
  healthScore: number; // 0 to 100
  inputsEvaluated: string[];
  outputsEmitted: string[];
  lastExecutionTimeMs: number;
}

export function emulateSystemStates(): ModuleEmulatedState[] {
  return [
    {
      moduleId: 'M.1',
      moduleName: 'Autonomous Opportunity Scanner',
      status: 'COMPLETED',
      healthScore: 98,
      inputsEvaluated: ['Market data feeds', 'Financial Ledgers', 'Operational Cost DB'],
      outputsEmitted: ['Divergence Signals', 'Anomaly Traces'],
      lastExecutionTimeMs: 120
    },
    {
      moduleId: 'M.2',
      moduleName: 'Drift Detector',
      status: 'COMPLETED',
      healthScore: 95,
      inputsEvaluated: ['Divergence Signals'],
      outputsEmitted: ['Semantic Drift Reports', 'Critical Drift Alerts'],
      lastExecutionTimeMs: 80
    },
    {
      moduleId: 'M.3',
      moduleName: 'Optimization Candidate Generator',
      status: 'COMPLETED',
      healthScore: 97,
      inputsEvaluated: ['Divergence Signals', 'Semantic Drift Reports'],
      outputsEmitted: ['Optimization Candidates'],
      lastExecutionTimeMs: 150
    },
    {
      moduleId: 'M.4',
      moduleName: 'Proposal Governance Gate',
      status: 'COMPLETED',
      healthScore: 94,
      inputsEvaluated: ['Optimization Candidates'],
      outputsEmitted: ['Authorized Proposals'],
      lastExecutionTimeMs: 210
    },
    {
      moduleId: 'M.5',
      moduleName: 'Outcome Validation Engine',
      status: 'COMPLETED',
      healthScore: 96,
      inputsEvaluated: ['Authorized Proposals', 'Simulated Baselines'],
      outputsEmitted: ['Outcome Probability Curves'],
      lastExecutionTimeMs: 310
    },
    {
      moduleId: 'M.6',
      moduleName: 'Meta-Learning Engine',
      status: 'COMPLETED',
      healthScore: 92,
      inputsEvaluated: ['Outcome Probability Curves'],
      outputsEmitted: ['Cognitive Weight Upgrades'],
      lastExecutionTimeMs: 420
    },
    {
      moduleId: 'M.7',
      moduleName: 'Optimization Council',
      status: 'COMPLETED',
      healthScore: 95,
      inputsEvaluated: ['Cognitive Weight Upgrades', 'AI Agent Ballots'],
      outputsEmitted: ['Council Directives'],
      lastExecutionTimeMs: 340
    },
    {
      moduleId: 'M.8',
      moduleName: 'Risk Sandbox Environment',
      status: 'COMPLETED',
      healthScore: 97,
      inputsEvaluated: ['Council Directives'],
      outputsEmitted: ['Simulated Risk Forecasts'],
      lastExecutionTimeMs: 510
    },
    {
      moduleId: 'M.9',
      moduleName: 'Strategy Orchestrator',
      status: 'COMPLETED',
      healthScore: 99,
      inputsEvaluated: ['Simulated Risk Forecasts'],
      outputsEmitted: ['Global Executable Strategies'],
      lastExecutionTimeMs: 250
    },
    {
      moduleId: 'M.10',
      moduleName: 'Council Simulator',
      status: 'COMPLETED',
      healthScore: 94,
      inputsEvaluated: ['Global Executable Strategies'],
      outputsEmitted: ['Synthetic Vote Maps'],
      lastExecutionTimeMs: 180
    },
    {
      moduleId: 'M.11',
      moduleName: 'Executive Recommendation Engine',
      status: 'COMPLETED',
      healthScore: 98,
      inputsEvaluated: ['Synthetic Vote Maps'],
      outputsEmitted: ['Formal Advisory Briefings'],
      lastExecutionTimeMs: 290
    },
    {
      moduleId: 'M.12',
      moduleName: 'Executive Approval Gate',
      status: 'COMPLETED',
      healthScore: 100,
      inputsEvaluated: ['Formal Advisory Briefings'],
      outputsEmitted: ['Authorized Executive Orders'],
      lastExecutionTimeMs: 140
    },
    {
      moduleId: 'M.13',
      moduleName: 'Governance Stream',
      status: 'COMPLETED',
      healthScore: 96,
      inputsEvaluated: ['Authorized Executive Orders'],
      outputsEmitted: ['Live Governance Event Streams'],
      lastExecutionTimeMs: 220
    },
    {
      moduleId: 'M.14',
      moduleName: 'Memory Compression Engine',
      status: 'COMPLETED',
      healthScore: 93,
      inputsEvaluated: ['Live Governance Event Streams'],
      outputsEmitted: ['Compact Semantic Nodes'],
      lastExecutionTimeMs: 450
    },
    {
      moduleId: 'M.15',
      moduleName: 'Memory Reconciliation Engine',
      status: 'COMPLETED',
      healthScore: 95,
      inputsEvaluated: ['Compact Semantic Nodes'],
      outputsEmitted: ['Reconciled Consensus Memories'],
      lastExecutionTimeMs: 380
    },
    {
      moduleId: 'M.16',
      moduleName: 'Memory Stabilization Layer',
      status: 'COMPLETED',
      healthScore: 98,
      inputsEvaluated: ['Reconciled Consensus Memories'],
      outputsEmitted: ['Immutable Truth Lock Anchors'],
      lastExecutionTimeMs: 260
    }
  ];
}
