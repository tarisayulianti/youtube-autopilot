import { PackageOpinions } from './delegate-opinion-engine.js';

export interface ConsensusScorecard {
  packageId: string;
  approvalRatioPct: number; // Percentage of positive / conditional votes
  vetoCount: number; // Volume of REJECTs from core compliance delegates
  consensusScore: number; // Weighted consensus rating (0-100)
  riskTensionPct: number; // 0-100 reflecting friction/disagreement rate
  verdict: 'APPROVED' | 'CONDITIONAL_APPROVED' | 'REJECTED';
}

/**
 * Calculates quantitative consensus indexes.
 */
export function calculateConsensus(packageOpinions: PackageOpinions[]): ConsensusScorecard[] {
  return packageOpinions.map(pkgOpt => {
    let approveCount = 0;
    let conditionalCount = 0;
    let rejectCount = 0;
    let vetoCount = 0;

    let weightedSum = 0;
    let confidenceSum = 0;

    pkgOpt.opinions.forEach(op => {
      let voteWeight = 0;
      if (op.vote === 'APPROVE') {
        voteWeight = 100;
        approveCount++;
      } else if (op.vote === 'CONDITIONAL_APPROVE') {
        voteWeight = 70;
        conditionalCount++;
      } else {
        voteWeight = 0;
        rejectCount++;
        
        // Compliance/Risk delegates can levy vetoes
        if (op.delegateId === 'RISK' || op.delegateId === 'GOVERNANCE' || op.delegateId === 'CERTIFICATION') {
          vetoCount++;
        }
      }

      weightedSum += voteWeight * op.confidence;
      confidenceSum += op.confidence;
    });

    const approvalRatioPct = Math.round(((approveCount + conditionalCount) / pkgOpt.opinions.length) * 100);
    const consensusScore = Math.round(weightedSum / confidenceSum);

    // Risk tension reflects discord: standard deviation or delta between high-growth and risk opinions
    // Simply calculated as the spread between standard approval counters and rejections
    const riskTensionPct = Math.round((rejectCount / pkgOpt.opinions.length) * 100 + (vetoCount * 20));

    let verdict: 'APPROVED' | 'CONDITIONAL_APPROVED' | 'REJECTED' = 'REJECTED';
    if (vetoCount >= 1 || consensusScore < 60) {
      verdict = 'REJECTED';
    } else if (consensusScore >= 85 && vetoCount === 0) {
      verdict = 'APPROVED';
    } else {
      verdict = 'CONDITIONAL_APPROVED';
    }

    return {
      packageId: pkgOpt.packageId,
      approvalRatioPct,
      vetoCount,
      consensusScore,
      riskTensionPct: Math.min(100, riskTensionPct),
      verdict
    };
  });
}
