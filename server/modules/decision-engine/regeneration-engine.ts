import { CandidateInputPayload } from './candidate-evaluator.js';
import { DecisionPredictionResult } from './prediction-engine.js';
import { ConfidenceResult } from './confidence-engine.js';
import { DecisionScoreResult } from './scoring-engine.js';
import { DecisionStrategyResult } from './strategy-engine.js';

export interface RegenerationTarget {
  component: 'title' | 'thumbnail' | 'script' | 'voice' | 'seo';
  reason: string;
  instruction: string;
}

export interface RegenerationDecision {
  candidateId: string;
  evaluatedAt: string;
  shouldRegenerate: boolean;
  attemptNumber: number;
  maxAttempts: number;
  targets: RegenerationTarget[];
  summary: string;
}

/**
 * REGENERATION ENGINE
 * Evaluates candidates against minimum confidence and performance thresholds.
 * If candidate quality is insufficient, generates targeted regeneration instructions up to a maximum of 3 attempts.
 */
export function evaluateCandidateRegeneration(
  input: CandidateInputPayload,
  prediction: DecisionPredictionResult,
  confidence: ConfidenceResult,
  score: DecisionScoreResult,
  strategy: DecisionStrategyResult,
  currentAttempts: number = 0
): RegenerationDecision {
  const maxAttempts = 3;
  const targets: RegenerationTarget[] = [];

  const confidenceThreshold = 65;
  const ctrThreshold = 5.0; // %
  const retentionThreshold = 45.0; // %

  // Check Title
  if (strategy.titleDecision.confidence < 70) {
    targets.push({
      component: 'title',
      reason: `Title confidence score (${strategy.titleDecision.confidence}) is below target 70.`,
      instruction: 'Regenerate title options focusing on higher emotional contrast, numbers, or curiosity hooks.'
    });
  }

  // Check Thumbnail
  if ((prediction.expectedCTR.expected ?? 0) < ctrThreshold || strategy.thumbnailDecision.needRegeneration) {
    targets.push({
      component: 'thumbnail',
      reason: `Expected CTR (${prediction.expectedCTR.expected ?? '—'}%) is below minimum threshold (${ctrThreshold}%).`,
      instruction: 'Redesign thumbnail prompt using vibrant focal colors, large readable text, and expressive subject visuals.'
    });
  }

  // Check Script — retensi null = tidak ada data retensi historis, jadi
  // pemeriksaan retensi dilewati (bukan dianggap lolos/gagal).
  const expectedRetention = prediction.expectedRetention.expected;
  if ((expectedRetention !== null && expectedRetention !== undefined && expectedRetention < retentionThreshold) || strategy.scriptDecision.action === 'REGENERATE') {
    targets.push({
      component: 'script',
      reason: `Expected retention (${expectedRetention ?? '—'}%) is below retention threshold (${retentionThreshold}%).`,
      instruction: 'Rewrite script hook to deliver value within the first 10 seconds and remove fluff in middle sections.'
    });
  }

  // Check Voice
  if (strategy.voiceDecision.action === 'REGENERATE') {
    targets.push({
      component: 'voice',
      reason: 'Voice naturalness rating is below quality benchmark.',
      instruction: 'Re-synthesize voice audio track with energetic cadence and adjusted pauses.'
    });
  }

  // Check Confidence
  if (confidence.confidenceScore < confidenceThreshold && targets.length === 0) {
    targets.push({
      component: 'seo',
      reason: `Overall confidence (${confidence.confidenceScore}) is below target threshold (${confidenceThreshold}).`,
      instruction: 'Enrich SEO tags, hashtags, and keyword density in description.'
    });
  }

  const overflowMax = currentAttempts >= maxAttempts;
  const shouldRegenerate = targets.length > 0 && !overflowMax;

  let summary = 'Candidate meets all quality and confidence criteria. Proceeding to approval.';
  if (overflowMax && targets.length > 0) {
    summary = `Maximum regeneration attempts (${maxAttempts}) reached. Proceeding with best-available candidate state.`;
  } else if (shouldRegenerate) {
    summary = `Candidate flagged for targeted regeneration across ${targets.length} component(s) (Attempt ${currentAttempts + 1}/${maxAttempts}).`;
  }

  return {
    candidateId: input.candidateId,
    evaluatedAt: new Date().toISOString(),
    shouldRegenerate,
    attemptNumber: currentAttempts + 1,
    maxAttempts,
    targets,
    summary
  };
}
