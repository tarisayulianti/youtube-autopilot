export type LifecycleStage =
  | 'PROPOSED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'READY'
  | 'IN_PROGRESS'
  | 'BLOCKED'
  | 'ON_HOLD'
  | 'REVIEW'
  | 'COMPLETED'
  | 'ARCHIVED';

export interface StageTransition {
  transitionId: string;
  initiativeId: string;
  fromStage: LifecycleStage | 'START';
  toStage: LifecycleStage;
  timestamp: string; // ISO String
  operator: string; // e.g. "AI_CEO_AGENT" or "SUPERVISOR_KEY_H3"
  justification: string;
}

export interface InitiativeLifecycleHistory {
  initiativeId: string;
  transitions: StageTransition[];
  currentStage: LifecycleStage;
  totalDaysSinceInception: number;
  stageDurationsDays: { [key in LifecycleStage]?: number };
}

// Generate static, robust simulated history for each initiative to represent a realistic system
const historicalTransitions: StageTransition[] = [
  // INIT-301
  {
    transitionId: 'TR-101',
    initiativeId: 'INIT-301',
    fromStage: 'START',
    toStage: 'PROPOSED',
    timestamp: '2026-05-10T09:00:00Z',
    operator: 'M.25_ENGINE_AUTONOMOUS',
    justification: 'Initial identification of price elasticity optimization potentials.'
  },
  {
    transitionId: 'TR-102',
    initiativeId: 'INIT-301',
    fromStage: 'PROPOSED',
    toStage: 'UNDER_REVIEW',
    timestamp: '2026-05-12T14:30:00Z',
    operator: 'M.26_INTELLIGENCE_AGENT',
    justification: 'Supervisor requested full feasibility check on price thresholds.'
  },
  {
    transitionId: 'TR-103',
    initiativeId: 'INIT-301',
    fromStage: 'UNDER_REVIEW',
    toStage: 'APPROVED',
    timestamp: '2026-05-20T10:00:00Z',
    operator: 'SUPERVISOR_SIG_A1',
    justification: 'Manual supervisory sign-off on pricing boundaries completed.'
  },
  {
    transitionId: 'TR-104',
    initiativeId: 'INIT-301',
    fromStage: 'APPROVED',
    toStage: 'READY',
    timestamp: '2026-05-22T08:00:00Z',
    operator: 'AI_CEO_ORCHESTRATOR',
    justification: 'Security tests and edge environment readiness checks passed.'
  },
  {
    transitionId: 'TR-105',
    initiativeId: 'INIT-301',
    fromStage: 'READY',
    toStage: 'IN_PROGRESS',
    timestamp: '2026-05-25T11:15:00Z',
    operator: 'AI_CEO_ORCHESTRATOR',
    justification: 'Staged roll-out to 5% cohort initiated.'
  },

  // INIT-302
  {
    transitionId: 'TR-201',
    initiativeId: 'INIT-302',
    fromStage: 'START',
    toStage: 'PROPOSED',
    timestamp: '2026-06-01T08:00:00Z',
    operator: 'M.26_INTELLIGENCE_AGENT',
    justification: 'Discovered high notification drop-off rates on weekend segments.'
  },
  {
    transitionId: 'TR-202',
    initiativeId: 'INIT-302',
    fromStage: 'PROPOSED',
    toStage: 'UNDER_REVIEW',
    timestamp: '2026-06-03T10:00:00Z',
    operator: 'M.26_INTELLIGENCE_AGENT',
    justification: 'Automated policy exploration simulation initialized.'
  },
  {
    transitionId: 'TR-203',
    initiativeId: 'INIT-302',
    fromStage: 'UNDER_REVIEW',
    toStage: 'APPROVED',
    timestamp: '2026-06-10T12:00:00Z',
    operator: 'SUPERVISOR_SIG_C2',
    justification: 'Approved staggered alert delay logic.'
  },
  {
    transitionId: 'TR-204',
    initiativeId: 'INIT-302',
    fromStage: 'APPROVED',
    toStage: 'READY',
    timestamp: '2026-06-15T09:00:00Z',
    operator: 'AI_CEO_ORCHESTRATOR',
    justification: 'Sandbox checks completed. Awaiting final scheduling trigger.'
  },

  // INIT-303
  {
    transitionId: 'TR-301',
    initiativeId: 'INIT-303',
    fromStage: 'START',
    toStage: 'PROPOSED',
    timestamp: '2026-06-18T10:00:00Z',
    operator: 'M.26_INTELLIGENCE_AGENT',
    justification: 'Detected vulnerability in coupon stack loops.'
  },
  {
    transitionId: 'TR-303',
    initiativeId: 'INIT-303',
    fromStage: 'PROPOSED',
    toStage: 'UNDER_REVIEW',
    timestamp: '2026-06-20T16:00:00Z',
    operator: 'M.26_INTELLIGENCE_AGENT',
    justification: 'Initiated active inspection of historical abuse vectors.'
  },

  // INIT-304
  {
    transitionId: 'TR-401',
    initiativeId: 'INIT-304',
    fromStage: 'START',
    toStage: 'PROPOSED',
    timestamp: '2026-04-10T09:00:00Z',
    operator: 'M.25_ENGINE_AUTONOMOUS',
    justification: 'Identified redundant database replicas run costs.'
  },
  {
    transitionId: 'TR-402',
    initiativeId: 'INIT-304',
    fromStage: 'PROPOSED',
    toStage: 'APPROVED',
    timestamp: '2026-04-12T14:00:00Z',
    operator: 'SUPERVISOR_SIG_D8',
    justification: 'Cost savings threshold approved.'
  },
  {
    transitionId: 'TR-403',
    initiativeId: 'INIT-304',
    fromStage: 'APPROVED',
    toStage: 'IN_PROGRESS',
    timestamp: '2026-04-15T11:00:00Z',
    operator: 'AI_CEO_ORCHESTRATOR',
    justification: 'Down-scaling replicas.'
  },
  {
    transitionId: 'TR-404',
    initiativeId: 'INIT-304',
    fromStage: 'IN_PROGRESS',
    toStage: 'COMPLETED',
    timestamp: '2026-04-20T17:00:00Z',
    operator: 'AI_CEO_ORCHESTRATOR',
    justification: 'Completed scaling. Operational stability verified.'
  },

  // INIT-305
  {
    transitionId: 'TR-501',
    initiativeId: 'INIT-305',
    fromStage: 'START',
    toStage: 'PROPOSED',
    timestamp: '2026-05-01T10:00:00Z',
    operator: 'M.15_RECONCILIATION',
    justification: 'Identified API payload latency spikes on mobile.'
  },
  {
    transitionId: 'TR-502',
    initiativeId: 'INIT-305',
    fromStage: 'PROPOSED',
    toStage: 'UNDER_REVIEW',
    timestamp: '2026-05-05T09:00:00Z',
    operator: 'M.15_RECONCILIATION',
    justification: 'Staged for feasibility review.'
  },
  {
    transitionId: 'TR-503',
    initiativeId: 'INIT-305',
    fromStage: 'UNDER_REVIEW',
    toStage: 'ON_HOLD',
    timestamp: '2026-05-15T14:00:00Z',
    operator: 'SUPERVISOR_SIG_A1',
    justification: 'Temporarily deferred until security-hardening dependencies resolve.'
  },

  // INIT-306
  {
    transitionId: 'TR-601',
    initiativeId: 'INIT-306',
    fromStage: 'START',
    toStage: 'PROPOSED',
    timestamp: '2026-06-25T11:00:00Z',
    operator: 'M.22_ROADMAP',
    justification: 'Feedback loops recommended to stabilize optimization velocity.'
  }
];

export function getTransitions(): StageTransition[] {
  return historicalTransitions;
}

export function addSimulatedTransition(
  initiativeId: string,
  fromStage: LifecycleStage | 'START',
  toStage: LifecycleStage,
  operator: string,
  justification: string
): StageTransition {
  const transition: StageTransition = {
    transitionId: `TR-${Math.floor(1000 + Math.random() * 9000)}`,
    initiativeId,
    fromStage,
    toStage,
    timestamp: new Date().toISOString(),
    operator,
    justification
  };
  historicalTransitions.push(transition);
  return transition;
}

export function clearSimulatedTransitions(): void {
  // Reset transitions array back to defaults
  historicalTransitions.length = 0;
  // Push back defaults
  const defaults = getTransitionsDefaultState();
  defaults.forEach(d => historicalTransitions.push(d));
}

function getTransitionsDefaultState(): StageTransition[] {
  return [
    {
      transitionId: 'TR-101',
      initiativeId: 'INIT-301',
      fromStage: 'START',
      toStage: 'PROPOSED',
      timestamp: '2026-05-10T09:00:00Z',
      operator: 'M.25_ENGINE_AUTONOMOUS',
      justification: 'Initial identification of price elasticity optimization potentials.'
    },
    {
      transitionId: 'TR-102',
      initiativeId: 'INIT-301',
      fromStage: 'PROPOSED',
      toStage: 'UNDER_REVIEW',
      timestamp: '2026-05-12T14:30:00Z',
      operator: 'M.26_INTELLIGENCE_AGENT',
      justification: 'Supervisor requested full feasibility check on price thresholds.'
    },
    {
      transitionId: 'TR-103',
      initiativeId: 'INIT-301',
      fromStage: 'UNDER_REVIEW',
      toStage: 'APPROVED',
      timestamp: '2026-05-20T10:00:00Z',
      operator: 'SUPERVISOR_SIG_A1',
      justification: 'Manual supervisory sign-off on pricing boundaries completed.'
    },
    {
      transitionId: 'TR-104',
      initiativeId: 'INIT-301',
      fromStage: 'APPROVED',
      toStage: 'READY',
      timestamp: '2026-05-22T08:00:00Z',
      operator: 'AI_CEO_ORCHESTRATOR',
      justification: 'Security tests and edge environment readiness checks passed.'
    },
    {
      transitionId: 'TR-105',
      initiativeId: 'INIT-301',
      fromStage: 'READY',
      toStage: 'IN_PROGRESS',
      timestamp: '2026-05-25T11:15:00Z',
      operator: 'AI_CEO_ORCHESTRATOR',
      justification: 'Staged roll-out to 5% cohort initiated.'
    },
    {
      transitionId: 'TR-201',
      initiativeId: 'INIT-302',
      fromStage: 'START',
      toStage: 'PROPOSED',
      timestamp: '2026-06-01T08:00:00Z',
      operator: 'M.26_INTELLIGENCE_AGENT',
      justification: 'Discovered high notification drop-off rates on weekend segments.'
    },
    {
      transitionId: 'TR-202',
      initiativeId: 'INIT-302',
      fromStage: 'PROPOSED',
      toStage: 'UNDER_REVIEW',
      timestamp: '2026-06-03T10:00:00Z',
      operator: 'M.26_INTELLIGENCE_AGENT',
      justification: 'Automated policy exploration simulation initialized.'
    },
    {
      transitionId: 'TR-203',
      initiativeId: 'INIT-302',
      fromStage: 'UNDER_REVIEW',
      toStage: 'APPROVED',
      timestamp: '2026-06-10T12:00:00Z',
      operator: 'SUPERVISOR_SIG_C2',
      justification: 'Approved staggered alert delay logic.'
    },
    {
      transitionId: 'TR-204',
      initiativeId: 'INIT-302',
      fromStage: 'APPROVED',
      toStage: 'READY',
      timestamp: '2026-06-15T09:00:00Z',
      operator: 'AI_CEO_ORCHESTRATOR',
      justification: 'Sandbox checks completed. Awaiting final scheduling trigger.'
    },
    {
      transitionId: 'TR-301',
      initiativeId: 'INIT-303',
      fromStage: 'START',
      toStage: 'PROPOSED',
      timestamp: '2026-06-18T10:00:00Z',
      operator: 'M.26_INTELLIGENCE_AGENT',
      justification: 'Detected vulnerability in coupon stack loops.'
    },
    {
      transitionId: 'TR-303',
      initiativeId: 'INIT-303',
      fromStage: 'PROPOSED',
      toStage: 'UNDER_REVIEW',
      timestamp: '2026-06-20T16:00:00Z',
      operator: 'M.26_INTELLIGENCE_AGENT',
      justification: 'Initiated active inspection of historical abuse vectors.'
    },
    {
      transitionId: 'TR-401',
      initiativeId: 'INIT-304',
      fromStage: 'START',
      toStage: 'PROPOSED',
      timestamp: '2026-04-10T09:00:00Z',
      operator: 'M.25_ENGINE_AUTONOMOUS',
      justification: 'Identified redundant database replicas run costs.'
    },
    {
      transitionId: 'TR-402',
      initiativeId: 'INIT-304',
      fromStage: 'PROPOSED',
      toStage: 'APPROVED',
      timestamp: '2026-04-12T14:00:00Z',
      operator: 'SUPERVISOR_SIG_D8',
      justification: 'Cost savings threshold approved.'
    },
    {
      transitionId: 'TR-403',
      initiativeId: 'INIT-304',
      fromStage: 'APPROVED',
      toStage: 'IN_PROGRESS',
      timestamp: '2026-04-15T11:00:00Z',
      operator: 'AI_CEO_ORCHESTRATOR',
      justification: 'Down-scaling replicas.'
    },
    {
      transitionId: 'TR-404',
      initiativeId: 'INIT-304',
      fromStage: 'IN_PROGRESS',
      toStage: 'COMPLETED',
      timestamp: '2026-04-20T17:00:00Z',
      operator: 'AI_CEO_ORCHESTRATOR',
      justification: 'Completed scaling. Operational stability verified.'
    },
    {
      transitionId: 'TR-501',
      initiativeId: 'INIT-305',
      fromStage: 'START',
      toStage: 'PROPOSED',
      timestamp: '2026-05-01T10:00:00Z',
      operator: 'M.15_RECONCILIATION',
      justification: 'Identified API payload latency spikes on mobile.'
    },
    {
      transitionId: 'TR-502',
      initiativeId: 'INIT-305',
      fromStage: 'PROPOSED',
      toStage: 'UNDER_REVIEW',
      timestamp: '2026-05-05T09:00:00Z',
      operator: 'M.15_RECONCILIATION',
      justification: 'Staged for feasibility review.'
    },
    {
      transitionId: 'TR-503',
      initiativeId: 'INIT-305',
      fromStage: 'UNDER_REVIEW',
      toStage: 'ON_HOLD',
      timestamp: '2026-05-15T14:00:00Z',
      operator: 'SUPERVISOR_SIG_A1',
      justification: 'Temporarily deferred until security-hardening dependencies resolve.'
    },
    {
      transitionId: 'TR-601',
      initiativeId: 'INIT-306',
      fromStage: 'START',
      toStage: 'PROPOSED',
      timestamp: '2026-06-25T11:00:00Z',
      operator: 'M.22_ROADMAP',
      justification: 'Feedback loops recommended to stabilize optimization velocity.'
    }
  ];
}

export function computeLifecycleHistory(initiativeId: string, currentStage: LifecycleStage): InitiativeLifecycleHistory {
  const transitions = historicalTransitions.filter(t => t.initiativeId === initiativeId);
  
  if (transitions.length === 0) {
    return {
      initiativeId,
      transitions: [],
      currentStage,
      totalDaysSinceInception: 0,
      stageDurationsDays: {}
    };
  }

  // Sort transitions by timestamp ascending
  transitions.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  // Calculate durations in days between transitions
  const durations: { [key in LifecycleStage]?: number } = {};
  const now = new Date();

  for (let i = 0; i < transitions.length; i++) {
    const start = new Date(transitions[i].timestamp);
    const end = (i + 1 < transitions.length) ? new Date(transitions[i + 1].timestamp) : now;
    const diffMs = end.getTime() - start.getTime();
    const diffDays = Math.max(0.1, parseFloat((diffMs / (1000 * 60 * 60 * 24)).toFixed(1)));

    const stage = transitions[i].toStage;
    durations[stage] = (durations[stage] || 0) + diffDays;
  }

  const inception = new Date(transitions[0].timestamp);
  const totalDaysSinceInception = Math.max(0.1, parseFloat(((now.getTime() - inception.getTime()) / (1000 * 60 * 60 * 24)).toFixed(1)));

  return {
    initiativeId,
    transitions,
    currentStage,
    totalDaysSinceInception,
    stageDurationsDays: durations
  };
}
