export interface GovernanceClassification {
  requiresCouncilApproval: boolean;
  requiredVotingQuorum: string;
  doctrineScopeMatched: 'M_INTERNAL_PARAMETERS' | 'STRATEGIC_DOCTRINE_AMENDMENT' | 'SANDBOX_PASSIVE_AUTO_TUNING';
  isSafeForTesting: boolean;
}

export function classifyGovernanceScope(sourceModule: string, proposedState: string): GovernanceClassification {
  if (sourceModule === 'Executive Council' || sourceModule === 'Portfolio Governance') {
    return {
      requiresCouncilApproval: true,
      requiredVotingQuorum: 'SUPERMAJORITY_66_PERCENT',
      doctrineScopeMatched: 'STRATEGIC_DOCTRINE_AMENDMENT',
      isSafeForTesting: false
    };
  }

  if (proposedState.toLowerCase().includes('experiment') || proposedState.toLowerCase().includes('timeout') || proposedState.toLowerCase().includes('validation')) {
    return {
      requiresCouncilApproval: true, // Let's keep it true as requested by the user ("Proposal only. Approval required: YES. Goes to Council. Selesai.")
      requiredVotingQuorum: 'SIMPLE_MAJORITY',
      doctrineScopeMatched: 'M_INTERNAL_PARAMETERS',
      isSafeForTesting: true
    };
  }

  return {
    requiresCouncilApproval: true,
    requiredVotingQuorum: 'SIMPLE_MAJORITY',
    doctrineScopeMatched: 'M_INTERNAL_PARAMETERS',
    isSafeForTesting: true
  };
}
