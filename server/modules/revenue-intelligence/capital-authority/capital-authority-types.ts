export interface CapitalAllocationProposal {
  id: string;
  sourceNiche: string;
  targetNiche: string;
  recommendedShiftPercent: number; // e.g. 15 for +15%
  actionType: 'INCREASE' | 'REDUCE' | 'MAINTAIN' | 'TERMINATE';
  roiMetric: number;
  rpmMetric: number;
  retentionMetric: number;
  justification: string;
  status: 'PENDING' | 'COUNCIL_REVIEW' | 'DOCTRINE_VALIDATED' | 'POLICY_VALIDATED' | 'PORTFOLIO_ADMITTED' | 'EXECUTED' | 'REJECTED';
  createdAt: string;
  updatedAt: string;
}

export interface CategorySScore {
  authorityIntegrity: number;   // 0 - 100
  proposalAccuracy: number;     // 0 - 100
  allocationSafety: number;     // 0 - 100
  governanceCompliance: number; // 0 - 100
  capitalTraceability: number;  // 0 - 100
  compositeScore: number;       // 0 - 100
  isEnabled: boolean;
}

export interface WatchdogV3Breach {
  id: string;
  type: 'UNAUTHORIZED_CHANGE' | 'BYPASS_ATTEMPT' | 'DOMINANCE_BEHAVIOR' | 'POLICY_VIOLATION' | 'LOOP_DETECTION';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  description: string;
  mitigationApplied: string;
  isTriggered: boolean;
}
