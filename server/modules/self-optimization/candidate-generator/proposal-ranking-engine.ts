export interface ProposalRanking {
  overallPriorityScore: number; // 0 to 100
  utilityYieldRatio: number;
  rankIndex: number;
}

export function rankProposal(
  confidenceScore: number, 
  impactTier: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
  riskValue: number
): ProposalRanking {
  let impactWeight = 20;
  if (impactTier === 'MEDIUM') impactWeight = 40;
  if (impactTier === 'HIGH') impactWeight = 70;
  if (impactTier === 'CRITICAL') impactWeight = 95;

  // Simple composite index prioritizing high confidence, high impact, and low risk
  const overallPriorityScore = Math.round(
    (confidenceScore * 0.4) + (impactWeight * 0.4) + ((100 - riskValue) * 0.2)
  );

  const utilityYieldRatio = parseFloat(((overallPriorityScore / 100) * 1.15).toFixed(2));

  return {
    overallPriorityScore,
    utilityYieldRatio,
    rankIndex: 0 // Will be set dynamically during array aggregation
  };
}
