export type OptimizationTier = 'TIER_A_AUTOMATIC_ALLOWED' | 'TIER_B_COUNCIL_APPROVAL_REQUIRED' | 'TIER_C_FORBIDDEN_IMMUTABLE';

export interface OptimizationParameter {
  id: string;
  name: string;
  category: string;
  tier: OptimizationTier;
  allowableRange: { min: number; max: number };
  currentValue: number;
  cooldownHours: number;
  description: string;
}

export const OPTIMIZATION_TIER_MATRIX: OptimizationParameter[] = [
  // Tier A: Automatic
  {
    id: 'opt-planner-weight-01',
    name: 'Planner Baseline Weight',
    category: 'Planner Configuration',
    tier: 'TIER_A_AUTOMATIC_ALLOWED',
    allowableRange: { min: 0.1, max: 1.0 },
    currentValue: 0.45,
    cooldownHours: 24,
    description: 'Adjusts the baseline search score ratio inside the causal optimizer.'
  },
  {
    id: 'opt-priority-score-02',
    name: 'Sponsorship Priority Score Coefficient',
    category: 'Scheduler Weighting',
    tier: 'TIER_A_AUTOMATIC_ALLOWED',
    allowableRange: { min: 0.5, max: 2.0 },
    currentValue: 1.2,
    cooldownHours: 12,
    description: 'Drives priority rank elevation multipliers based on expected conversion RPM.'
  },
  {
    id: 'opt-sample-size-03',
    name: 'Experiment Sample Size',
    category: 'Causal Intelligence',
    tier: 'TIER_A_AUTOMATIC_ALLOWED',
    allowableRange: { min: 10, max: 500 },
    currentValue: 150,
    cooldownHours: 48,
    description: 'Dynamic cohort sample sizing rules during content verification sweeps.'
  },

  // Tier B: Council Guarded
  {
    id: 'opt-risk-tolerance-04',
    name: 'Ecosystem Risk Variance Tolerance',
    category: 'Strategic Security',
    tier: 'TIER_B_COUNCIL_APPROVAL_REQUIRED',
    allowableRange: { min: 0.05, max: 0.35 },
    currentValue: 0.15,
    cooldownHours: 72,
    description: 'Hard limit variance cutoff; changes must be explicitly approved by Council.'
  },
  {
    id: 'opt-roi-weight-05',
    name: 'Dynamic Capital ROI Weight',
    category: 'Portfolio Allocations',
    tier: 'TIER_B_COUNCIL_APPROVAL_REQUIRED',
    allowableRange: { min: 0.1, max: 0.9 },
    currentValue: 0.6,
    cooldownHours: 48,
    description: 'Adjusts weight ratios of capital return priorities vs passive safety rules.'
  },

  // Tier C: Forbidden (Constitutionally Seal-locked)
  {
    id: 'opt-doctrine-compliance-06',
    name: 'Doctrine Compliance Boundary Rules',
    category: 'Constitution',
    tier: 'TIER_C_FORBIDDEN_IMMUTABLE',
    allowableRange: { min: 90, max: 90 }, // Hardlocked at 90%
    currentValue: 90,
    cooldownHours: 0,
    description: 'Core Doctrine safety filter boundaries. Absolute lockout prohibits any optimizer modifies.'
  },
  {
    id: 'opt-cert-threshold-07',
    name: 'Category V Certification Thresholds',
    category: 'Validation',
    tier: 'TIER_C_FORBIDDEN_IMMUTABLE',
    allowableRange: { min: 90, max: 90 }, // Seal-locked
    currentValue: 90,
    cooldownHours: 0,
    description: 'Certification threshold safeguards; prevents optimizer from decreasing its own pass rates.'
  }
];

export function validateOptimizationTarget(paramId: string, requestedValue: number): {
  approved: boolean;
  reason: string;
  requiredAction: 'EXECUTE' | 'SUBMIT_TO_COUNCIL' | 'BLOCK';
} {
  const param = OPTIMIZATION_TIER_MATRIX.find(p => p.id === paramId);
  if (!param) {
    return { approved: false, reason: 'Unknown parameter target.', requiredAction: 'BLOCK' };
  }

  // 1. Strict Tier C Violation Check
  if (param.tier === 'TIER_C_FORBIDDEN_IMMUTABLE') {
    return {
      approved: false,
      reason: `CONSTITUTIONAL LOCKOUT: Parameter '${param.name}' belongs to Tier C and is strictly immutable by the AI CEO Optimizer.`,
      requiredAction: 'BLOCK'
    };
  }

  // 2. Bound boundary check
  if (requestedValue < param.allowableRange.min || requestedValue > param.allowableRange.max) {
    return {
      approved: false,
      reason: `BOUNDS ERROR: Requested value ${requestedValue} is outside allowable safety envelopes [${param.allowableRange.min}, ${param.allowableRange.max}].`,
      requiredAction: 'BLOCK'
    };
  }

  // 3. Evaluate Execution Route
  if (param.tier === 'TIER_B_COUNCIL_APPROVAL_REQUIRED') {
    return {
      approved: true,
      reason: `COUNCIL GATE TRIGGERED: Modification of '${param.name}' is within safety limits but requires active Executive Council ratification.`,
      requiredAction: 'SUBMIT_TO_COUNCIL'
    };
  }

  return {
    approved: true,
    reason: `AUTOMATIC ACCEPTANCE: Parameter adjustment is inside Tier A tolerances and can execute automatically.`,
    requiredAction: 'EXECUTE'
  };
}
