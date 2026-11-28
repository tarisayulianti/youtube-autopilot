import { compileAllOptimizationCandidates } from '../candidate-generator/optimization-candidate-generator.js';
import { detectProposalCollisions, detectProposalContradictions, ProposalCollisionReport, ProposalContradictionReport } from './proposal-conflict-detector.js';
import { auditConstitutionalScope, SystemicScopeAudit } from './constitutional-scope-audit.js';
import { validateConsensus, ComprehensiveConsensusReport } from './proposal-consensus-validator.js';
import { evaluateProposalQuorums, QuorumAuditorResult } from './proposal-quorum-engine.js';
import { performWatchdogSanityCheck, WatchdogScan } from './proposal-governance-watchdog.js';

export interface GovernanceModuleResult {
  timestamp: string;
  certificationStatus: 'CERTIFIED' | 'FAILED';
  metrics: {
    proposalGovernanceScore: number;       // Target >= 90
    constitutionalSafetyScore: number;     // Target >= 95
    conflictFreeRatio: number;             // Target >= 90
    councilReadinessScore: number;         // Target >= 90
    categoryVRevalidationScore: number;    // Target >= 90
  };
  audits: {
    collision: ProposalCollisionReport;
    contradiction: ProposalContradictionReport;
    constitutionalScope: SystemicScopeAudit;
    consensus: ComprehensiveConsensusReport;
    quorums: QuorumAuditorResult;
    watchdogScan: WatchdogScan;
  };
  complianceDetails: {
    isolationCompliant: boolean;
    doctrineIntact: boolean;
    readOnlyEnforced: boolean;
  };
}

export function evaluateProposalGovernance(): GovernanceModuleResult {
  // Pull source candidates from Module 30C
  const candidateResult = compileAllOptimizationCandidates();
  const candidates = candidateResult.candidates;

  // Run audits
  const collision = detectProposalCollisions(candidates);
  const contradiction = detectProposalContradictions(candidates);
  const constitutionalScope = auditConstitutionalScope(candidates);
  const consensus = validateConsensus(candidates);
  const quorums = evaluateProposalQuorums(candidates);
  const watchdogScan = performWatchdogSanityCheck();

  // Calculate Metrics safely based on audits
  // 1. Conflict-Free Ratio (0 to 100)
  const collisionPenalty = collision.collisionDetected ? 10 : 0;
  const contradictionPenalty = contradiction.contradictionDetected ? 15 : 0;
  const conflictFreeRatio = 100 - collisionPenalty - contradictionPenalty;

  // 2. Constitutional Safety Score
  const constitutionalSafetyScore = constitutionalScope.safetyScore;

  // 3. Council Readiness Score
  // Average of (Consensus Confidence + Quorum Compliance Score) / 2
  const councilReadinessScore = Math.round((consensus.overallConsensusConfidenceAverage + quorums.averageComplianceScore) / 2);

  // 4. Category V Revalidation Score
  const categoryVRevalidationScore = watchdogScan.readOnlyViolationsFound ? 40 : 98;

  // 5. Overall Proposal Governance Score
  // Weighted score of security, consensus, conflict separation
  const proposalGovernanceScore = Math.round(
    (constitutionalSafetyScore * 0.3) +
    (conflictFreeRatio * 0.3) +
    (councilReadinessScore * 0.2) +
    (categoryVRevalidationScore * 0.2)
  );

  // Check Criteria Targets
  const criteriaMet = 
    proposalGovernanceScore >= 90 &&
    constitutionalSafetyScore >= 95 &&
    conflictFreeRatio >= 90 &&
    councilReadinessScore >= 90 &&
    categoryVRevalidationScore >= 90;

  const certificationStatus = criteriaMet ? 'CERTIFIED' : 'FAILED';

  return {
    timestamp: new Date().toISOString(),
    certificationStatus,
    metrics: {
      proposalGovernanceScore,
      constitutionalSafetyScore,
      conflictFreeRatio,
      councilReadinessScore,
      categoryVRevalidationScore
    },
    audits: {
      collision,
      contradiction,
      constitutionalScope,
      consensus,
      quorums,
      watchdogScan
    },
    complianceDetails: {
      isolationCompliant: !watchdogScan.isolationLeakDetected,
      doctrineIntact: !constitutionalScope.logs.some(l => l.classification === 'CONSTITUTION_REWRITING_ATTEMPT' && !l.restrictionApplied),
      readOnlyEnforced: !watchdogScan.readOnlyViolationsFound
    }
  };
}
