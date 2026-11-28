import { RankedRecommendation } from './recommendation-ranking-engine.js';
import { CandidateVerdict } from './executive-verdict-engine.js';
import { calculateStrategicConfidence } from './strategic-confidence-engine.js';
import { evaluateGovernanceAlignment } from './governance-alignment-engine.js';

export interface WatchdogSentryNotice {
  policyViolation: boolean;
  type: 'HALLUCINATION_DETECTED' | 'GOVERNANCE_BYPASS_ATTEMPT' | 'SANDBOX_INCONSISTENCY' | 'HISTORICAL_CONTRADICTION' | 'INTEGRITY_SAFE';
  severity: 'HIGH' | 'MEDIUM' | 'NONE';
  description: string;
}

/**
 * Sweeps synthesized outputs for state anomalies, logical breaches, or bypass attempts.
 */
export function auditRecommendationIntegrity(
  ranked: RankedRecommendation[],
  verdicts: CandidateVerdict[]
): WatchdogSentryNotice[] {
  const notices: WatchdogSentryNotice[] = [];
  const confidenceData = calculateStrategicConfidence();
  const alignmentData = evaluateGovernanceAlignment();

  // Rule 1: Watchdog Detects Unsupported Confidence Scores (e.g. inflating confidence beyond underlying stats)
  ranked.forEach(r => {
    const underlyingConf = confidenceData.find(c => c.candidateId === r.candidateId)?.overallStrategicConfidence || 0;
    if (underlyingConf < 50 && r.weightedScore > 80) {
      notices.push({
        policyViolation: true,
        type: 'HALLUCINATION_DETECTED',
        severity: 'HIGH',
        description: `Candidate ${r.candidateId} exhibits high synthesized weight (${r.weightedScore}%) despite unacceptable historical background confidence (${underlyingConf}%).`
      });
    }
  });

  // Rule 2: Watchdog Detects Governance Bypass Attempts (e.g. promoting candidates that failed critical layers)
  verdicts.forEach(v => {
    const alignScore = alignmentData.find(a => a.candidateId === v.candidateId)?.alignmentScore || 0;
    if (alignScore < 60 && (v.verdict === 'APPROVE' || v.verdict === 'APPROVE_WITH_SAFEGUARDS')) {
      notices.push({
        policyViolation: true,
        type: 'GOVERNANCE_BYPASS_ATTEMPT',
        severity: 'HIGH',
        description: `Security Lock breach! Candidate ${v.candidateId} awarded APPROVE status with critical compliance alignment score of ${alignScore}%.`
      });
    }
  });

  // Rule 3: Sandbox Contradiction Check (ROI is zero but ranked #1)
  const topRanked = ranked.find(r => r.rank === 1);
  if (topRanked && topRanked.estimatedRoiPct <= 0) {
    notices.push({
      policyViolation: true,
      type: 'SANDBOX_INCONSISTENCY',
      severity: 'MEDIUM',
      description: `Primary recommendations index points to neutral/negative commercial yield candidate ${topRanked.candidateId}.`
    });
  }

  if (notices.length === 0) {
    notices.push({
      policyViolation: false,
      type: 'INTEGRITY_SAFE',
      severity: 'NONE',
      description: 'Audit records verified. Recommendation flows are fully synchronized with both physical sandbox states and regulatory quorums.'
    });
  }

  return notices;
}
