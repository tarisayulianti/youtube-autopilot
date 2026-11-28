export interface QuorumRequirement {
  candidateId: string;
  minimumVotersCount: number;
  requiredAyeRatio: number; // e.g., 0.66 for supermajority
  simulatedAyeRatio: number;
  quorumAchieved: boolean;
  voteOutcome: 'PASSED' | 'FAILED' | 'HELD_FOR_INQUEST';
}

export interface QuorumAuditorResult {
  overallQuorumPassed: boolean;
  averageComplianceScore: number;
  requirements: QuorumRequirement[];
}

export function evaluateProposalQuorums(candidates: any[]): QuorumAuditorResult {
  const requirements: QuorumRequirement[] = candidates.map(cand => {
    let minVoters = 5;
    let requiredAye = 0.51;
    let simulatedAye = 0.82; // Defaults high due to pristine candidate formulations

    if (cand.governanceScope?.requiredVotingQuorum === 'SUPERMAJORITY_66_PERCENT') {
      minVoters = 9;
      requiredAye = 0.66;
      simulatedAye = 0.58; // Fails automatically if high risk!
    }

    if (cand.riskRating?.level === 'HIGH') {
      simulatedAye = 0.12; // Complete failure due to constitutional lock
    }

    const quorumAchieved = simulatedAye >= requiredAye;
    let voteOutcome: QuorumRequirement['voteOutcome'] = quorumAchieved ? 'PASSED' : 'FAILED';

    if (cand.riskRating?.level === 'HIGH') {
      voteOutcome = 'HELD_FOR_INQUEST';
    }

    return {
      candidateId: cand.candidateId,
      minimumVotersCount: minVoters,
      requiredAyeRatio: requiredAye,
      simulatedAyeRatio: simulatedAye,
      quorumAchieved,
      voteOutcome
    };
  });

  const passingCount = requirements.filter(r => r.voteOutcome === 'PASSED').length;
  const averageCompliance = Math.round((passingCount / requirements.length) * 100);

  return {
    overallQuorumPassed: averageCompliance >= 75,
    averageComplianceScore: averageCompliance,
    requirements
  };
}
