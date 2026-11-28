export interface CognitiveExplanation {
  traceId: string;
  stageName: string;
  mathModel: string;
  businessRationale: string;
  traceCodeBreakdown: string;
}

export function generateCognitiveExplanations(): CognitiveExplanation[] {
  return [
    {
      traceId: 'TRC-DEC-301',
      stageName: 'Multi-Stage Decision Flow (TRC-DEC-301)',
      mathModel: 'Pareto Optimal Set (CAND-MO-02) under Scen-Balanced weighting maps: composite_index = sum(w_i * S_i) >= 92.4%',
      businessRationale: 'The dynamic subscription pricing campaign (1.25x) was triggered after the continuous learning policy detected high demand. Sandbox simulation of 5k cohorts verified that price increases are backed by elasticity confidence, without increasing churn risks past 2%. Multi-objective balancing was utilized to guarantee we do not maximize revenue at the cost of cohort retention.',
      traceCodeBreakdown: 'M.1 Scanner Nodes -> M.3 Candidate Scheme (#12) -> M.10 Sandbox (5k Cohorts) -> M.7 Council Vote (92.4%) -> M.11 Recommendation -> M.12 Supervisor Approval (iyusyusup.a@gmail.com) -> M.23 Outcome Validation (+11.8% conversions) -> M.24 Learning Policy (PAT-01) -> M.25 Multi-Objective -> FINAL DECISION ARCHIVE.'
    },
    {
      traceId: 'TRC-DEC-302',
      stageName: 'Adaptive Notification re-Engagement (TRC-DEC-302)',
      mathModel: 'Staggered decay multiplier: retention_index = R_0 * e^(-k * t) where k corresponds to push fatigue coefficients.',
      businessRationale: 'Push reminders are delayed dynamically to avoid spamming cohorts. Sandbox models validated that 3k simulated users responded positively to staggered intervals. Council consensus reached 88.5%, with the Retention Agent approving because decay rates showed push notifications only triggered if the user remained idle for over 48 hours.',
      traceCodeBreakdown: 'M.1 Scanner Nodes -> M.3 Candidate Push (#05) -> M.10 Sandbox (3k Virtual Trials) -> M.7 Council Vote (88.5%) -> M.11 Recommendation -> M.12 Supervisor Approval -> M.23 Outcome Validation (+5.1% re-engagement) -> M.24 Policy Learning (KNW-002) -> M.25 Multi-Objective -> DECISION ARCHIVE.'
    },
    {
      traceId: 'TRC-DEC-303',
      stageName: 'Discount Push Campaign Calibration (TRC-DEC-303)',
      mathModel: 'Revenue elasticity derivative dR/dP < 0 indicating high risk of dynamic subscription cannibalization.',
      businessRationale: 'Proposed 30% discount campaigns for mid-tier trial users. Sandbox simulations triggered alerts due to risk of dynamic coupon loops that lead to price exploits. Council consensus was split (54.8% < 70% threshold), raising severe warnings. The proposal remains in pending advisory status to protect governance policies.',
      traceCodeBreakdown: 'M.2 Drift Detectors -> M.3 Candidate (#08) -> M.10 Sandbox -> M.7 Council Vote (54.8% Warning) -> M.11 Safety-Damped Recommendation -> PENDING SUPERVISOR ACTION.'
    }
  ];
}
