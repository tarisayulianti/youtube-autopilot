import { CandidateInputPayload, CandidateEvaluationResult } from './candidate-evaluator.js';
import { DecisionPredictionResult } from './prediction-engine.js';
import { calibrateConfidenceModel } from '../self-learning/confidence-calibrator.js';

export interface ConfidenceBreakdown {
  historicalSimilarity: number; // 0-100
  trendStability: number;       // 0-100
  predictionVariance: number;   // 0-100 (higher = tighter bounds, more confident)
  metadataQuality: number;      // 0-100
  topicConfidence: number;     // 0-100
  thumbnailConfidence: number; // 0-100
  scriptConfidence: number;    // 0-100
}

export interface ConfidenceResult {
  candidateId: string;
  calculatedAt: string;
  confidenceScore: number; // 0-100
  breakdown: ConfidenceBreakdown;
  rationale: string;
}

/**
 * CONFIDENCE ENGINE
 * Evaluates the statistical statistical variance, historical precedent,
 * and component completeness to assign a 0-100 confidence metric.
 */
export function calculateCandidateConfidence(
  input: CandidateInputPayload,
  evaluation: CandidateEvaluationResult,
  prediction: DecisionPredictionResult
): ConfidenceResult {
  // 1. Historical Similarity (0-100)
  const historicalSimilarity = Math.min(100, Math.max(50, 70 + (input.targetKeywords?.length || 0) * 4));

  // 2. Trend Stability (0-100)
  const trendStability = Math.min(100, Math.max(40, (input.trendScore || 75) + 5));

  // 3. Prediction Variance Confidence
  // Smaller spread between minimum and maximum views -> higher confidence score.
  // Views dari T4 selalu berupa angka bila prediksi ada; ?? 0 hanya penjaga tipe.
  const viewMax = prediction.expectedViews.maximum ?? prediction.expectedViews.expected ?? 0;
  const viewMin = prediction.expectedViews.minimum ?? prediction.expectedViews.expected ?? 0;
  const viewExpected = prediction.expectedViews.expected ?? 0;
  const viewRangeRatio = viewExpected > 0 ? (viewMax - viewMin) / viewExpected : 0;
  const predictionVariance = Math.min(100, Math.max(30, Math.round(100 - viewRangeRatio * 20)));

  // 4. Metadata Quality (0-100)
  let metadataQuality = 60;
  if (input.seo && input.seo.seoKeywords?.length > 3) metadataQuality += 20;
  if (input.targetKeywords && input.targetKeywords.length > 0) metadataQuality += 15;

  // 5. Topic Confidence (0-100)
  const topicConfidence = evaluation.scores.topicQuality;

  // 6. Thumbnail Confidence (0-100)
  let thumbnailConfidence = 70;
  if (input.thumbnailPrompt && input.thumbnailPrompt.length > 20) thumbnailConfidence = 88;

  // 7. Script Confidence (0-100)
  let scriptConfidence = 65;
  if (input.script) scriptConfidence = 85;

  const breakdown: ConfidenceBreakdown = {
    historicalSimilarity,
    trendStability,
    predictionVariance,
    metadataQuality,
    topicConfidence,
    thumbnailConfidence,
    scriptConfidence
  };

  // Weighted average confidence
  let rawScore = Math.round(
    historicalSimilarity * 0.15 +
    trendStability * 0.15 +
    predictionVariance * 0.15 +
    metadataQuality * 0.15 +
    topicConfidence * 0.15 +
    thumbnailConfidence * 0.12 +
    scriptConfidence * 0.13
  );

  let calibration = { calibrationMultiplier: 1.0, confidenceOffset: 0.0 };
  try {
    calibration = calibrateConfidenceModel();
  } catch (e) {
    // fallback
  }

  const confidenceScore = Math.min(100, Math.max(0, Math.round(rawScore * calibration.calibrationMultiplier + calibration.confidenceOffset)));

  const rationale = confidenceScore >= 75
    ? "High statistical confidence backed by strong keyword alignment, low prediction variance, and complete metadata."
    : confidenceScore >= 60
    ? "Moderate confidence. Recommended for publishing with performance tracking."
    : "Low confidence due to high prediction variance or missing metadata components.";

  return {
    candidateId: input.candidateId,
    calculatedAt: new Date().toISOString(),
    confidenceScore,
    breakdown,
    rationale
  };
}
