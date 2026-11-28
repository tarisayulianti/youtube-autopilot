import { getPatterns, getPatternValidations, getBrainScores, saveBrainScores } from '../learning-db.js';
import { calculateDecayCoefficient, calculateOverallFreshnessRatio } from './confidence-decay.js';
import { validateBrainPatterns } from './pattern-validator.js';
import { runMetaPatternAggregation } from './meta-pattern-engine.js';
import { BrainScore } from '../learning-types.js';

/**
 * BrainScoreEngine
 * Combines validation records, decaying confidence weight structures, and freshness
 * indicators to determine deep health, drift metrics, and continuous learning precision.
 * K4 — null bila tidak ada pola maupun validasi sama sekali (tidak ada yang
 * bisa diukur). Default karangan lama (accuracy 88.5, drift 11.2,
 * confidence 82, freshness 100) dihapus: komponen tanpa data = null.
 */
export function calculateBrainScore(): BrainScore | null {
  const patterns = getPatterns();

  // Trigger validation and meta pattern generation if not run yet to ensure fresh scores
  const validations = getPatternValidations().length > 0 ? getPatternValidations() : validateBrainPatterns();

  if (patterns.length === 0 && validations.length === 0) {
    return null;
  }

  // 1. Calculate accuracy (average validation score)
  // K4 — hanya validasi yang accuracyScore-nya terukur yang dirata-rata;
  // bila tidak ada satu pun → null.
  const validationScores = validations
    .map(v => v.accuracyScore)
    .filter((s): s is number => typeof s === 'number' && Number.isFinite(s));
  const accuracy = validationScores.length > 0
    ? parseFloat((validationScores.reduce((acc, score) => acc + score, 0) / validationScores.length).toFixed(1))
    : null;

  // 2. Calculate freshness using decay intervals
  const patternDates = patterns.map(p => p.updatedAt || p.createdAt);
  const freshness = calculateOverallFreshnessRatio(patternDates);

  // 3. Calculate confidence with freshness-decay weights applied
  const confidenceSum = patterns.reduce((acc, p) => {
    const decay = calculateDecayCoefficient(p.updatedAt || p.createdAt);
    return acc + (p.confidenceScore * decay);
  }, 0);
  const avgConfidence = patterns.length > 0 ? (confidenceSum / patterns.length) : null;
  const confidence = avgConfidence === null ? null : parseFloat((avgConfidence * 100).toFixed(1));

  // 4. Calculate drift based on overall prediction error
  // K4 — hanya validasi yang predictionError-nya terukur yang dirata-rata.
  const predictionErrors = validations
    .map(v => v.predictionError)
    .filter((e): e is number => typeof e === 'number' && Number.isFinite(e));
  const drift = predictionErrors.length > 0
    ? parseFloat((predictionErrors.reduce((acc, err) => acc + err, 0) / predictionErrors.length).toFixed(1))
    : null;

  // 5. Calculate collective Brain Health index
  // Formula: Weighted blend of (Accuracy * 0.4) + (Confidence * 0.3) + (Freshness * 0.3)
  // K4 — null bila salah satu komponen null.
  const health =
    accuracy !== null && confidence !== null && freshness !== null
      ? parseFloat(Math.min(100, Math.max(0, (accuracy * 0.4) + (confidence * 0.3) + (freshness * 0.3))).toFixed(1))
      : null;

  const score: BrainScore = {
    accuracy,
    confidence,
    freshness,
    drift,
    health,
    calculatedAt: new Date().toISOString()
  };

  const scores = getBrainScores();
  scores.unshift(score); // Add most recent first
  // Cap history at 50 runs for storage efficiency
  saveBrainScores(scores.slice(0, 50));

  return score;
}
