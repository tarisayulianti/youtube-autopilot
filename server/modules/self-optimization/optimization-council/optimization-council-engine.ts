import { compileAllOptimizationCandidates, OptimizationCandidate } from '../candidate-generator/optimization-candidate-generator.js';
import { evaluateProposalGovernance, GovernanceModuleResult } from '../proposal-governance/proposal-governance-engine.js';

export interface CouncilAgendaItem {
  id: string; // agenda item ID, e.g. "AGD-PC-RF-442"
  candidate: OptimizationCandidate;
  governanceCategory: string;
  relevanceScore: number;
  requiresSupermajority: boolean;
  dossierStatus: 'COMPLETE' | 'INCOMPLETE';
  preCouncilGovernanceStatus: 'PASSED_AUDIT' | 'WARNING' | 'FAILED_AUDIT';
}

export interface CouncilAgendaPackage {
  assemblySessionId: string;
  creationTimestamp: string;
  agendaItems: CouncilAgendaItem[];
  preCouncilAuditSummary: {
    totalItems: number;
    certifiedGovenance: boolean;
    governanceScore: number;
  };
}

export function compileCouncilAgendaPackage(): CouncilAgendaPackage {
  const candidateResult = compileAllOptimizationCandidates();
  const govResult = evaluateProposalGovernance();

  const agendaItems: CouncilAgendaItem[] = candidateResult.candidates.map(candidate => {
    // Check if proposal has any constitutional risk warnings
    const isRiskHigh = candidate.riskRating.scoreValue >= 70;
    const isSupermajorityNeeded = candidate.expectedImpact.impactTier === 'CRITICAL' || candidate.expectedImpact.impactTier === 'HIGH' || isRiskHigh;
    
    // Check if it bypassed governance stages or had conflicts
    const hasConflicts = govResult.audits.collision.collisionDetected || govResult.audits.contradiction.contradictionDetected;
    
    let preCouncilStatus: 'PASSED_AUDIT' | 'WARNING' | 'FAILED_AUDIT' = 'PASSED_AUDIT';
    if (hasConflicts) {
      preCouncilStatus = 'WARNING';
    }
    if (govResult.certificationStatus === 'FAILED') {
      preCouncilStatus = 'FAILED_AUDIT';
    }

    return {
      id: `AGD-${candidate.candidateId}`,
      candidate,
      governanceCategory: candidate.governanceScope.doctrineScopeMatched,
      relevanceScore: candidate.ranking.overallPriorityScore,
      requiresSupermajority: isSupermajorityNeeded,
      dossierStatus: candidate.evidenceLineage.evidenceText ? 'COMPLETE' : 'INCOMPLETE',
      preCouncilGovernanceStatus: preCouncilStatus
    };
  });

  return {
    assemblySessionId: 'SESSION-2026-M06-M7',
    creationTimestamp: new Date().toISOString(),
    agendaItems,
    preCouncilAuditSummary: {
      totalItems: agendaItems.length,
      certifiedGovenance: govResult.certificationStatus === 'CERTIFIED',
      governanceScore: govResult.metrics.proposalGovernanceScore
    }
  };
}
