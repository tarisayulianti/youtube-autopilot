import { compileRevenueDelegateRecommendation, DelegateVoteRecommendation } from './revenue-delegate.js';

export interface RevenueCouncilBridgeAudit {
  participationRatePercent: number; // 0 - 100
  influenceScore: number;          // 0 - 100
  adoptionRatePercent: number;     // 0 - 100
  delegateVote: DelegateVoteRecommendation;
  councilImpactSummary: string;
  isRegisteredOnAgenda: boolean;
}

export function compileRevenueCouncilBridge(): RevenueCouncilBridgeAudit {
  const delegateVote = compileRevenueDelegateRecommendation();

  // Audit calculations simulating dynamic runtime verification
  const participationRatePercent = 100; // Since our delegate is registered and scanned on every run
  
  // Influence is higher when stance is APPROVE/REJECT and stabilityRating is extreme
  const isExtreme = delegateVote.criteriaScores.stabilityRating < 40 || delegateVote.criteriaScores.stabilityRating > 75;
  const influenceScore = isExtreme ? 85 : 60;

  // Adoption rate represents simulated board alignment with the stance
  const adoptionRatePercent = delegateVote.stance === 'APPROVE' ? 90 : delegateVote.stance === 'REJECT' ? 75 : 50;

  const councilImpactSummary = delegateVote.stance === 'APPROVE'
    ? 'Council votes are heavily backed by strong video sponsor payout indicators and organic growth. Direct board alignment is high.'
    : 'Delegation cautions are actively steering Council discussions to mitigate core third-party dependencies.';

  return {
    participationRatePercent,
    influenceScore,
    adoptionRatePercent,
    delegateVote,
    councilImpactSummary,
    isRegisteredOnAgenda: true
  };
}
