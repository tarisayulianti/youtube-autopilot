export interface CadenceRoutine {
  id: string;
  name: string;
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  description: string;
  lastRunTimestamp: string;
  nextScheduledRun: string;
  agendaItems: string[];
  requiredAttendees: string[];
}

const cadenceRoutines: CadenceRoutine[] = [
  {
    id: 'CAD-DL-01',
    name: 'Executive Daily Standup & Alert Sync',
    frequency: 'DAILY',
    description: 'Immediate resolution of high-priority operational and governance blockages.',
    lastRunTimestamp: '2026-06-27T09:00:00Z',
    nextScheduledRun: '2026-06-28T09:00:00Z',
    agendaItems: [
      'Assess previous 24 hours of optimization scan signals',
      'Resolve active watchdog escalations',
      'Unblock critical path senior engineering resources'
    ],
    requiredAttendees: ['Chief Executive Officer (AI Advisory)', 'Lead SRE', 'VP of Security']
  },
  {
    id: 'CAD-WK-02',
    name: 'Weekly Strategy Alignment Review',
    frequency: 'WEEKLY',
    description: 'Inter-initiative roadmap calibration and LTV predictions check.',
    lastRunTimestamp: '2026-06-22T10:00:00Z',
    nextScheduledRun: '2026-06-29T10:00:00Z',
    agendaItems: [
      'Evaluate multi-objective feedback loop yields',
      'Review LTV predictor drift variances',
      'Confirm resource allocations and budget limits'
    ],
    requiredAttendees: ['Chief Executive Officer', 'Chief Revenue Officer', 'Lead Systems Engineer']
  },
  {
    id: 'CAD-MO-03',
    name: 'Monthly Governance & Portfolio Audit',
    frequency: 'MONTHLY',
    description: 'Master compliance reconciliation and capital rebalancing checkpoints.',
    lastRunTimestamp: '2026-06-01T11:00:00Z',
    nextScheduledRun: '2026-07-01T11:00:00Z',
    agendaItems: [
      'Reconcile general ledger with Cloud SQL transactions',
      'Run complete memory stability audit across AI agents',
      'Sign off on Category AP & AQ certification compliance matrices'
    ],
    requiredAttendees: ['Chief Executive Officer', 'Finance Director', 'Compliance Officer']
  },
  {
    id: 'CAD-QT-04',
    name: 'Quarterly Strategic Doctrine Calibration',
    frequency: 'QUARTERLY',
    description: 'Macro-economic risk model simulations and vision realignment.',
    lastRunTimestamp: '2026-04-01T14:00:00Z',
    nextScheduledRun: '2026-07-01T14:00:00Z',
    agendaItems: [
      'Simulate competitor intelligence and product placement updates',
      'Calibrate executive brain evolution neural layers',
      'Approve broad market growth multipliers and safety bounds'
    ],
    requiredAttendees: ['Chief Executive Officer', 'All Executive Board Members']
  },
  {
    id: 'CAD-AN-05',
    name: 'Annual Master Vision Alignment Summit',
    frequency: 'ANNUAL',
    description: 'Multi-year capability planning and fundamental doctrine refresh.',
    lastRunTimestamp: '2026-01-15T09:00:00Z',
    nextScheduledRun: '2027-01-15T09:00:00Z',
    agendaItems: [
      'Comprehensive self-optimization model structural audit',
      'Long term global capital reserve provisioning strategy',
      'AI-to-Human governance transition milestones'
    ],
    requiredAttendees: ['All Board Members', 'External System Security Auditors']
  }
];

export function getCadenceRoutines(): CadenceRoutine[] {
  return cadenceRoutines;
}
