import { analyzeRootCause, RootCauseTree } from './root-cause-analysis-engine.js';
import { evaluateCandidateRisk, RiskScore } from './candidate-risk-engine.js';
import { classifyGovernanceScope, GovernanceClassification } from './governance-scope-classifier.js';
import { rankProposal, ProposalRanking } from './proposal-ranking-engine.js';
import { compileLineageEvidence, LinageTrace } from './candidate-evidence-engine.js';

export interface OptimizationCandidate {
  candidateId: string;
  sourceModule: string;
  rootCause: RootCauseTree;
  evidenceLineage: {
    scannerSourceId: string;
    driftSourceId?: string;
    evidenceText: string;
    lineageTrace: LinageTrace;
  };
  currentState: string;
  proposedState: string;
  confidenceScore: number;
  expectedImpact: {
    impactTier: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    forecastedOutcome: string;
  };
  riskRating: RiskScore;
  governanceScope: GovernanceClassification;
  ranking: ProposalRanking;
  approvalRequired: boolean;
}

export interface CandidateGenerationResult {
  timestamp: string;
  status: 'ACTIVE_READONLY_PROPOSAL_ONLY';
  candidates: OptimizationCandidate[];
  summary: {
    totalCandidatesGenerated: number;
    highPriorityCount: number;
    averageConfidenceScore: number;
  };
}

export function compileAllOptimizationCandidates(): CandidateGenerationResult {
  const payloadList: Array<{
    id: string;
    module: string;
    scannerId: string;
    driftId?: string;
    current: string;
    proposed: string;
    confidence: number;
    impactTier: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    forecasted: string;
  }> = [
    {
      id: 'PC-RF-442',
      module: 'Revenue Engine',
      scannerId: 'opp-rev-01',
      driftId: 'drift-revenue-engine-1',
      current: 'Experiment frequency 3 runs per week. Programmatic direct placement priority locked at standard 40%.',
      proposed: 'Increase experiment frequency to 5 runs per week. Decoupled direct placement dynamic thresholds adjustable between 30%-60%.',
      confidence: 93,
      impactTier: 'HIGH',
      forecasted: '+8.2% RPM improvement with optimized direct programmatic split-testing yield.'
    },
    {
      id: 'PC-PF-443',
      module: 'Portfolio Governance',
      scannerId: 'opp-port-03',
      driftId: 'drift-portfolio-governance-3',
      current: 'Static diversification weight setting representing slow adaptation to current real-time YouTube trends.',
      proposed: 'Dynamic ROI reallocation intervals shortened from 10 days to 2 days; Strategic Doctrine re-adjustment proposal dispatched.',
      confidence: 88,
      impactTier: 'HIGH',
      forecasted: 'Mitigation of sponsorship tail risks and recovery of 14% drift in yield spread.'
    },
    {
      id: 'PC-EX-444',
      module: 'Experiment Engine',
      scannerId: 'opp-exp-02',
      driftId: 'drift-experiment-engine-4',
      current: 'Locked validation transition decay intervals of 72 hours across target direct-sponsorship cohorts.',
      proposed: 'Recalibrate validation transitions down to 48 hours to match active memory recall weight thresholds.',
      confidence: 86,
      impactTier: 'MEDIUM',
      forecasted: 'Reduced sample latency by 33% without compromising cohort significance coefficients.'
    },
    {
      id: 'PC-ME-445',
      module: 'Memory Engine',
      scannerId: 'opp-mem-05',
      driftId: 'drift-memory-engine-5',
      current: 'Unstructured nodes in SQLite index causing minor semantic retrieval duplication overhead and contradicting decay lessons.',
      proposed: 'Enforce similarity formatting normalization inside vector schemas before memory persistence.',
      confidence: 83,
      impactTier: 'LOW',
      forecasted: 'Removal of contradiction loops and 150ms similarity traversal retrieval latency speedup.'
    }
  ];

  const candidates: OptimizationCandidate[] = payloadList.map(item => {
    const rootCause = analyzeRootCause(item.module, item.driftId || 'GENERIC');
    const riskRating = evaluateCandidateRisk(item.proposed, item.module);
    const governanceScope = classifyGovernanceScope(item.module, item.proposed);
    const { trace, formattedEvidence } = compileLineageEvidence(item.scannerId, item.driftId);
    const rankingObj = rankProposal(item.confidence, item.impactTier, riskRating.scoreValue);

    return {
      candidateId: item.id,
      sourceModule: item.module,
      rootCause,
      evidenceLineage: {
        scannerSourceId: item.scannerId,
        driftSourceId: item.driftId,
        evidenceText: formattedEvidence,
        lineageTrace: trace
      },
      currentState: item.current,
      proposedState: item.proposed,
      confidenceScore: item.confidence,
      expectedImpact: {
        impactTier: item.impactTier,
        forecastedOutcome: item.forecasted
      },
      riskRating,
      governanceScope,
      ranking: rankingObj,
      approvalRequired: governanceScope.requiresCouncilApproval
    };
  });

  // Inject dynamic ranking indexes based on Overall Priority Score
  candidates.sort((a, b) => b.ranking.overallPriorityScore - a.ranking.overallPriorityScore);
  candidates.forEach((cand, index) => {
    cand.ranking.rankIndex = index + 1;
  });

  const averageConfidence = Math.round(
    candidates.reduce((sum, c) => sum + c.confidenceScore, 0) / candidates.length
  );

  return {
    timestamp: new Date().toISOString(),
    status: 'ACTIVE_READONLY_PROPOSAL_ONLY',
    candidates,
    summary: {
      totalCandidatesGenerated: candidates.length,
      highPriorityCount: candidates.filter(c => c.ranking.overallPriorityScore >= 75).length,
      averageConfidenceScore: averageConfidence
    }
  };
}
