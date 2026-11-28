export interface ExecutiveCommandCard {
  cardId: string;
  title: string;
  type: 'DECISION' | 'APPROVAL' | 'ESCALATION' | 'BLOCKER' | 'REVIEW';
  urgency: 'IMMEDIATE' | 'HIGH' | 'ROUTINE';
  description: string;
  originatingModule: string;
  proposedAction: string;
  consequenceOfDelay: string;
  status: 'PENDING_EXECUTIVE_ACTION' | 'APPROVED' | 'DISMISSED';
}

const commandCards: ExecutiveCommandCard[] = [
  {
    cardId: 'CMD-DEC-01',
    title: 'Dynamic R&D Capital Distribution Override',
    type: 'DECISION',
    urgency: 'IMMEDIATE',
    description: 'Optimize high-risk allocation cap from 40% to 35% to comply with GOV-RISK-01 criteria.',
    originatingModule: 'M.30 Resource Allocation Optimizer',
    proposedAction: 'Authorize automated adjustment policy constraints.',
    consequenceOfDelay: 'Watchdog will alert the regulatory agency on structural governance breach.',
    status: 'PENDING_EXECUTIVE_ACTION'
  },
  {
    cardId: 'CMD-APP-02',
    title: 'Multi-Objective Pricing Loop Deployment',
    type: 'APPROVAL',
    urgency: 'HIGH',
    description: 'Promote simulated sandbox pricing boundaries into general sandbox trial queues.',
    originatingModule: 'M.25 Multi-Objective Optimization',
    proposedAction: 'Approve pricing model deployment checklist and parameters.',
    consequenceOfDelay: 'Delayed delivery of autonomous yield optimization targets.',
    status: 'PENDING_EXECUTIVE_ACTION'
  },
  {
    cardId: 'CMD-ESC-03',
    title: 'Lead Engineering Bottleneck Escalation',
    type: 'ESCALATION',
    urgency: 'IMMEDIATE',
    description: 'FTE deficit detected! Core engineers are fully saturated with platform sandbox maintenance.',
    originatingModule: 'M.27 Executive Portfolio Manager',
    proposedAction: 'Approve outsourcing 3 temporary systems engineers to clear staging queue.',
    consequenceOfDelay: 'Critical path delivery of predictive churn pathways is halted.',
    status: 'PENDING_EXECUTIVE_ACTION'
  },
  {
    cardId: 'CMD-BLK-04',
    title: 'Staging Sandbox Coupon Abuse Loophole Blocker',
    type: 'BLOCKER',
    urgency: 'HIGH',
    description: 'Live test accounts blocked by automated safety regulator rules for high frequency transaction simulation.',
    originatingModule: 'M.19 Sandbox Security / Safety Regulator',
    proposedAction: 'Approve safety regulator exemption key for staging test suites.',
    consequenceOfDelay: 'Sandbox runs cannot proceed, halting outcome validation benchmarks.',
    status: 'PENDING_EXECUTIVE_ACTION'
  },
  {
    cardId: 'CMD-REV-05',
    title: 'Bi-Weekly AI CEO Executive Drift Audit',
    type: 'REVIEW',
    urgency: 'ROUTINE',
    description: 'Drift detector identified 3.2% alignment variance in strategic core initiatives.',
    originatingModule: 'M.2 Drift Detector',
    proposedAction: 'Trigger strategic policy realignment simulation run.',
    consequenceOfDelay: 'Slight deterioration of long-term predictive decision matrices.',
    status: 'PENDING_EXECUTIVE_ACTION'
  }
];

export function getExecutiveCommands(): ExecutiveCommandCard[] {
  return commandCards;
}
