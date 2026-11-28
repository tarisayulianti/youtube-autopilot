export interface OperatingViolation {
  violationId: string;
  type: 'CONFLICT' | 'MISSED_DEADLINE' | 'STALL' | 'CIRCULAR_DEPENDENCY' | 'GOVERNANCE_VIOLATION';
  severity: 'CRITICAL' | 'WARNING' | 'NOTICE';
  description: string;
  impactedModule: string;
  suggestedResolution: string;
}

const operatingViolations: OperatingViolation[] = [
  {
    violationId: 'VIO-CIRC-01',
    type: 'CIRCULAR_DEPENDENCY',
    severity: 'CRITICAL',
    description: 'Indirect circular dependency cycle detected between INIT-REV-25 (Pricing) and INIT-REV-26 (LTV Predictor) across optimization parameters.',
    impactedModule: 'M.25 Multi-Objective Optimization / M.26 Decision Intelligence',
    suggestedResolution: 'De-couple intermediate predictive calibration metrics and establish a master sandbox sync buffer.'
  },
  {
    violationId: 'VIO-DEAD-02',
    type: 'MISSED_DEADLINE',
    severity: 'WARNING',
    description: 'Unified Core Database Schema Audit is overdue by 3 days due to missing senior engineering signature.',
    impactedModule: 'M.18 System Integration',
    suggestedResolution: 'Initiate critical path approval override or transition Lead SRE from active support queues.'
  },
  {
    violationId: 'VIO-STL-03',
    type: 'STALL',
    severity: 'WARNING',
    description: 'Edge Static Payload Compression (INIT-LAT-15) has stalled with zero incremental progress commits over last 72 hours.',
    impactedModule: 'M.15 Edge Compression',
    suggestedResolution: 'Outsource maintenance of basic infrastructure components to clear systems engineers from basic tasks.'
  },
  {
    violationId: 'VIO-GOV-04',
    type: 'GOVERNANCE_VIOLATION',
    severity: 'CRITICAL',
    description: 'High-risk pricing initiative allocation exceeds safe operational threshold of 40% under Max ROI Directive.',
    impactedModule: 'M.30 Resource Allocation Optimizer',
    suggestedResolution: 'Re-balance simulation constraints to use the Balanced Risk or Conservative Lean Directive.'
  },
  {
    violationId: 'VIO-CON-05',
    type: 'CONFLICT',
    severity: 'NOTICE',
    description: 'Multi-Objective Pricing Boundary loop rules conflict with secondary coupon abuse staging validations on edge pricing redirects.',
    impactedModule: 'M.25 Multi-Objective / M.19 Sandbox Security',
    suggestedResolution: 'Integrate custom safety regulator exemption key into staging test configuration.'
  }
];

export function getOperatingViolations(): OperatingViolation[] {
  return operatingViolations;
}
