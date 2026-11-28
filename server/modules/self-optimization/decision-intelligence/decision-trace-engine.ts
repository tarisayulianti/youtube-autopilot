export interface TraceNode {
  stage: 'CANDIDATE' | 'SANDBOX' | 'COUNCIL_VOTE' | 'RECOMMENDATION' | 'APPROVAL' | 'VALIDATION' | 'LEARNING' | 'MULTI_OBJECTIVE' | 'FINAL_DECISION';
  name: string;
  status: 'COMPLETED' | 'WARNING' | 'CRITICAL' | 'PENDING';
  timestamp: string;
  details: string;
  evidenceId?: string;
}

export interface DecisionTrace {
  traceId: string;
  title: string;
  initiator: string;
  createdAt: string;
  overallStatus: 'CERTIFIED' | 'ADVISORY_PENDING' | 'BLOCKED';
  nodes: TraceNode[];
}

export function generateDecisionTraces(): DecisionTrace[] {
  return [
    {
      traceId: 'TRC-DEC-301',
      title: 'Elastic Subscription Dynamic Pricing Strategy',
      initiator: 'M.1 Scanner Nodes',
      createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      overallStatus: 'CERTIFIED',
      nodes: [
        {
          stage: 'CANDIDATE',
          name: 'Candidate Pricing Scheme Gen #12',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 23 * 3600 * 1000).toISOString(),
          details: 'M.3 generated pricing elasticity multipliers up to 1.25x for dynamic subscription models.',
          evidenceId: 'EVI-301-A'
        },
        {
          stage: 'SANDBOX',
          name: 'Sandbox Monte Carlo Simulations',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 21 * 3600 * 1000).toISOString(),
          details: 'Run 5,000 synthetic cohorts. Subscription conversion margins bounded with less than 2% deviation.',
          evidenceId: 'EVI-301-B'
        },
        {
          stage: 'COUNCIL_VOTE',
          name: 'Council Consensus Approval',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 19 * 3600 * 1000).toISOString(),
          details: 'Consensus score reached 92.4% with positive weights across Marketing and Finance agents.',
          evidenceId: 'EVI-301-C'
        },
        {
          stage: 'RECOMMENDATION',
          name: 'Executive Advisory Generation',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 17 * 3600 * 1000).toISOString(),
          details: 'M.11 formulated advisory report recommending Dynamic Paywall Price Elasticity Adjustments.',
          evidenceId: 'EVI-301-D'
        },
        {
          stage: 'APPROVAL',
          name: 'Supervisor Gated Signature',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 15 * 3600 * 1000).toISOString(),
          details: 'Supervisor iyusyusup.a@gmail.com approved and signed the executive recommendations.',
          evidenceId: 'EVI-301-E'
        },
        {
          stage: 'VALIDATION',
          name: 'Historical Outcome Verification',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
          details: 'M.23 confirmed subscription conversion gain reached 11.8%, outperforming the baseline forecast.',
          evidenceId: 'EVI-301-F'
        },
        {
          stage: 'LEARNING',
          name: 'Continuous Policy Extraction',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 9 * 3600 * 1000).toISOString(),
          details: 'M.24 extracted dynamic paywall acceleration pattern (PAT-01) with 96% reliability rating.',
          evidenceId: 'EVI-301-G'
        },
        {
          stage: 'MULTI_OBJECTIVE',
          name: 'High-Dimensional Frontier Alignment',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
          details: 'Aligned with Pareto non-dominated sets (CAND-MO-02), maintaining 92% balanced compromise index.',
          evidenceId: 'EVI-301-H'
        },
        {
          stage: 'FINAL_DECISION',
          name: 'Decision Certified & Archived',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
          details: 'Unified Decision Trace fully evaluated and recorded in the read-only audit log database.',
          evidenceId: 'EVI-301-I'
        }
      ]
    },
    {
      traceId: 'TRC-DEC-302',
      title: 'Staggered Notification re-Engagement Chain',
      initiator: 'M.1 Scanner Nodes',
      createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      overallStatus: 'CERTIFIED',
      nodes: [
        {
          stage: 'CANDIDATE',
          name: 'Candidate Notification Scheme Gen #05',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 46 * 3600 * 1000).toISOString(),
          details: 'M.3 generated staggered push intervals with adaptive weekend scheduling triggers.',
          evidenceId: 'EVI-302-A'
        },
        {
          stage: 'SANDBOX',
          name: 'Sandbox Multi-Cohort Evaluation',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 44 * 3600 * 1000).toISOString(),
          details: 'Assessed churn limits and response delays under 3,000 virtual trial configurations.',
          evidenceId: 'EVI-302-B'
        },
        {
          stage: 'COUNCIL_VOTE',
          name: 'Consensus Decision Vote',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 42 * 3600 * 1000).toISOString(),
          details: 'Consensus reached 88.5% with positive engagement markers from the Retention agent.',
          evidenceId: 'EVI-302-C'
        },
        {
          stage: 'RECOMMENDATION',
          name: 'Advisory Formulations',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 40 * 3600 * 1000).toISOString(),
          details: 'M.11 generated Staggered Notification Re-engagement Chains advisory limits.',
          evidenceId: 'EVI-302-D'
        },
        {
          stage: 'APPROVAL',
          name: 'Supervisor Signing Gate',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 38 * 3600 * 1000).toISOString(),
          details: 'Human-in-the-loop validation completed. Approved signature logged.',
          evidenceId: 'EVI-302-E'
        },
        {
          stage: 'VALIDATION',
          name: 'M.23 Outcome Certification',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 35 * 3600 * 1000).toISOString(),
          details: 'Verified 5.1% re-engagement spike with negligible user unsubscribe rates.',
          evidenceId: 'EVI-302-F'
        },
        {
          stage: 'LEARNING',
          name: 'M.24 Weekend Engagement Registration',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 32 * 3600 * 1000).toISOString(),
          details: 'Derived and formalized the Weekend Notification Engagement Drift rule (KNW-002).',
          evidenceId: 'EVI-302-G'
        },
        {
          stage: 'MULTI_OBJECTIVE',
          name: 'Sustained Equilibrium Alignment',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 29 * 3600 * 1000).toISOString(),
          details: 'Validated against multi-objective scenario weight configurations.',
          evidenceId: 'EVI-302-H'
        },
        {
          stage: 'FINAL_DECISION',
          name: 'Final Advisory Archiving',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
          details: 'Trace successfully validated and recorded in organizational memory.',
          evidenceId: 'EVI-302-I'
        }
      ]
    },
    {
      traceId: 'TRC-DEC-303',
      title: 'Discount Campaign Push Campaign Calibration',
      initiator: 'M.2 Drift Detectors',
      createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
      overallStatus: 'ADVISORY_PENDING',
      nodes: [
        {
          stage: 'CANDIDATE',
          name: 'Candidate discount push scheme Gen #08',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 70 * 3600 * 1000).toISOString(),
          details: 'Proposed a 30% discount offer targeting trial users inside the 30-to-60 day cohort segment.',
          evidenceId: 'EVI-303-A'
        },
        {
          stage: 'SANDBOX',
          name: 'Sandbox Pricing Simulation',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 68 * 3600 * 1000).toISOString(),
          details: 'Monte Carlo evaluation warning generated regarding dynamic pricing coupon loops.',
          evidenceId: 'EVI-303-B'
        },
        {
          stage: 'COUNCIL_VOTE',
          name: 'Consensus Verification Split',
          status: 'WARNING',
          timestamp: new Date(Date.now() - 66 * 3600 * 1000).toISOString(),
          details: 'Consensus divided at 54.8% due to severe downgrade risk markers raised by the Retention Agent.',
          evidenceId: 'EVI-303-C'
        },
        {
          stage: 'RECOMMENDATION',
          name: 'Safety-Damped Recommendation Draft',
          status: 'COMPLETED',
          timestamp: new Date(Date.now() - 64 * 3600 * 1000).toISOString(),
          details: 'M.11 generated recommendations with a strict 20% safety discount ceiling.',
          evidenceId: 'EVI-303-D'
        },
        {
          stage: 'APPROVAL',
          name: 'Pending Supervisor Signoff',
          status: 'PENDING',
          timestamp: new Date(Date.now() - 62 * 3600 * 1000).toISOString(),
          details: 'Currently awaiting human-supervisor signature to trigger validation loops.'
        }
      ]
    }
  ];
}
