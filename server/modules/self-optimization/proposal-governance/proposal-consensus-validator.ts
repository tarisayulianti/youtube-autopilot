export interface ConsensusEvaluation {
  candidateId: string;
  historicalSimulationYield: number; // 0 to 1
  consensusConfidence: number; // 0 to 100
  recommendedAction: 'DESTRUCTIVE_LOCK' | 'COUNCIL_DOCKET_RELEASE' | 'SANDBOX_EXPLORE';
}

export interface ComprehensiveConsensusReport {
  overallConsensusConfidenceAverage: number;
  unanimousAgreementAchieved: boolean;
  evaluations: ConsensusEvaluation[];
}

export function validateConsensus(candidates: any[]): ComprehensiveConsensusReport {
  const evaluations: ConsensusEvaluation[] = candidates.map(cand => {
    let historicYield = 0.85;
    let confidence = cand.confidenceScore || 85;
    let action: ConsensusEvaluation['recommendedAction'] = 'COUNCIL_DOCKET_RELEASE';

    if (cand.riskRating?.level === 'HIGH') {
      action = 'DESTRUCTIVE_LOCK';
      historicYield = 0.3;
    } else if (cand.governanceScope?.isSafeForTesting) {
      action = 'SANDBOX_EXPLORE';
      historicYield = 0.92;
    }

    return {
      candidateId: cand.candidateId,
      historicalSimulationYield: historicYield,
      consensusConfidence: confidence,
      recommendedAction: action
    };
  });

  const avgConfidence = evaluations.length > 0
    ? Math.round(evaluations.reduce((sum, e) => sum + e.consensusConfidence, 0) / evaluations.length)
    : 90;

  const unanimousAgreement = evaluations.every(e => e.recommendedAction !== 'DESTRUCTIVE_LOCK');

  return {
    overallConsensusConfidenceAverage: avgConfidence,
    unanimousAgreementAchieved: unanimousAgreement,
    evaluations
  };
}
