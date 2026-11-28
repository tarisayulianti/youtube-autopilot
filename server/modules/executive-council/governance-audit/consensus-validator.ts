import { ExecutiveDecision } from '../executive-types';

export interface ConsensusAuditResults {
  // HONESTY (Worker 7): semua akurasi null bila tidak ada keputusan yang
  // diaudit — dulu 100 karangan saat input kosong.
  majorityConsensusAccuracy: number | null; // 0-100%
  minorityRecAccuracy: number | null; // 0-100%
  consensusStabilityIndex: number | null; // 0-100%
  voteReliabilityIndex: number | null; // 0-100%
  voterDivergenceRate: number | null; // 0-100%
  formulaDetails: {
    majorityConsensusUrl: string;
    description: string;
  };
}

export function auditConsensus(decisions: ExecutiveDecision[]): ConsensusAuditResults {
  if (decisions.length === 0) {
    return {
      majorityConsensusAccuracy: null,
      minorityRecAccuracy: null,
      consensusStabilityIndex: null,
      voteReliabilityIndex: null,
      voterDivergenceRate: null,
      formulaDetails: {
        majorityConsensusUrl: "Formula: Consensus_Accuracy = (1 - (Disagreement_Index / 100)) * (Majority_Percentage / 100)",
        description: "Assesses how accurately the final chosen resolution mirrors the statistical central tendency of the multi-head delegate array."
      }
    };
  }

  // Calculate Majority Consensus Accuracy
  // Formula: average of (agreementIndex * (1 - conflictScore/100))
  let totalMajAccuracy = 0;
  let totalMinAccuracy = 0;
  let totalVoteReliability = 0;

  decisions.forEach(d => {
    const agreementFraction = d.agreementIndex / 100;
    const conflictFraction = d.conflictScore / 100;
    
    // Majority choice accuracy matches closely how aligned the decision direction is with lack of chaos
    const majAcc = agreementFraction * (1 - (conflictFraction * 0.5)) * 100;
    totalMajAccuracy += majAcc;

    // Minority accuracy matches the counter-correlation of minority opinion to risk concentration
    const minorityFraction = d.minorityOpinionIndex / 100;
    const minAcc = (1 - Math.abs(minorityFraction - (d.riskConcentrationIndex / 100))) * 100;
    totalMinAccuracy += minAcc;

    // Vote Reliability: 1 - variance in delegate votes (simulated)
    const votesCount = d.votes.length;
    const approveCount = d.votes.filter(v => v.recommendation === 'APPROVE').length;
    const rejectCount = d.votes.filter(v => v.recommendation === 'REJECT').length;
    const rawVariance = 1 - (Math.abs(approveCount - rejectCount) / (votesCount || 1));
    totalVoteReliability += (1 - (rawVariance * 0.3)) * 100;
  });

  const avgMajAccuracy = Math.round((totalMajAccuracy / decisions.length) * 10) / 10;
  const avgMinAccuracy = Math.round((totalMinAccuracy / decisions.length) * 10) / 10;
  const avgVoteReliability = Math.round((totalVoteReliability / decisions.length) * 10) / 10;

  // Consensus Stability Index: measured chronologically. Standard deviation of consensus scores.
  // HONESTY (Worker 7): stabilitas butuh >= 2 keputusan; dengan < 2
  // tidak terukur (dulu default 95.5 karangan).
  let consensusStabilityIndex: number | null = null;
  if (decisions.length >= 2) {
    const scores = decisions.map(d => d.consensusScore);
    const mean = scores.reduce((sum, s) => sum + s, 0) / scores.length;
    const variance = scores.reduce((sum, s) => sum + Math.pow(s - mean, 2), 0) / scores.length;
    const stdDev = Math.sqrt(variance);
    consensusStabilityIndex = Math.max(50, Math.round((100 - (stdDev * 1.5)) * 10) / 10);
  }

  // Divergence Rate: Average minority opinion ratio
  const avgDivergence = Math.round(
    (decisions.reduce((sum, d) => sum + d.minorityOpinionIndex, 0) / decisions.length) * 10
  ) / 10;

  return {
    majorityConsensusAccuracy: Math.min(100, Math.max(0, avgMajAccuracy)),
    minorityRecAccuracy: Math.min(100, Math.max(0, avgMinAccuracy)),
    consensusStabilityIndex,
    voteReliabilityIndex: Math.min(100, Math.max(0, avgVoteReliability)),
    voterDivergenceRate: avgDivergence,
    formulaDetails: {
      majorityConsensusUrl: "Consensus_Accuracy = AgreementFraction * (1 - (ConflictFraction * 0.5)) * 100",
      description: "Quantifies multi-agent governance efficiency by penalizing raw faction polarization scores dynamically."
    }
  };
}
