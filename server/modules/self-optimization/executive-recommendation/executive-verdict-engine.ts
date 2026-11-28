import { RankedRecommendation } from './recommendation-ranking-engine.js';
import { calculateStrategicConfidence } from './strategic-confidence-engine.js';
import { evaluateGovernanceAlignment } from './governance-alignment-engine.js';

export type ExecutiveVerdict = 'APPROVE' | 'APPROVE_WITH_SAFEGUARDS' | 'NEEDS_REVIEW' | 'REJECT';

export interface CandidateVerdict {
  candidateId: string;
  verdict: ExecutiveVerdict;
  rationale: string;
}

/**
 * Computes categorical verdicts using deterministic strategic confidence & safety threshholds.
 */
export function determineExecutiveVerdicts(ranked: RankedRecommendation[]): CandidateVerdict[] {
  const confidenceData = calculateStrategicConfidence();
  const alignmentData = evaluateGovernanceAlignment();

  return ranked.map(r => {
    const candidateId = r.candidateId;
    const conf = confidenceData.find(c => c.candidateId === candidateId)?.overallStrategicConfidence || 70;
    const alignment = alignmentData.find(a => a.candidateId === candidateId)?.alignmentScore || 70;

    let verdict: ExecutiveVerdict = 'NEEDS_REVIEW';
    let rationale = '';

    if (alignment >= 95 && conf >= 90) {
      verdict = 'APPROVE';
      rationale = 'Strategic confidence and compliance are pristine. Safe for broad deployment with zero additional constraints.';
    } else if (alignment >= 75 && conf >= 75) {
      verdict = 'APPROVE_WITH_SAFEGUARDS';
      rationale = 'Fulfills core return parameters but requires active watchdog limit constraints (Category AB) due to mild structural drift volatility.';
    } else if (alignment >= 50) {
      verdict = 'NEEDS_REVIEW';
      rationale = 'Moderate confidence ratings. Candidate must receive formal executive manual sign-off prior to sandbox deployment.';
    } else {
      verdict = 'REJECT';
      rationale = 'Fails background compliance quorums or possesses severe instability under multi-scenario evaluations.';
    }

    return {
      candidateId,
      verdict,
      rationale
    };
  });
}
