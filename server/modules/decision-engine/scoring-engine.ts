import { CandidateInputPayload, CandidateEvaluationResult } from './candidate-evaluator.js';
import { DecisionPredictionResult } from './prediction-engine.js';
import { ConfidenceResult } from './confidence-engine.js';
import { getOptimalScoringWeights } from '../self-learning/weight-optimizer.js';

export interface ScoreComponentBreakdown {
  trendScore: number;
  seoScore: number;
  researchScore: number;
  predictionScore: number;
  confidenceScore: number;
  historicalScore: number;
  competitionScore: number;
  noveltyScore: number;
  viralityScore: number;
  monetizationScore: number;
}

export interface DecisionScoreResult {
  candidateId: string;
  calculatedAt: string;
  overallScore: number; // 0-100
  tier: 'EXCELLENT' | 'GOOD' | 'MODERATE' | 'WEAK';
  components: ScoreComponentBreakdown;
  summary: string;
}

/**
 * SCORING ENGINE
 * Synthesizes 10 multi-objective signals into a single unified Decision Score (0–100).
 */
export function computeDecisionScore(
  input: CandidateInputPayload,
  evaluation: CandidateEvaluationResult,
  prediction: DecisionPredictionResult,
  confidence: ConfidenceResult
): DecisionScoreResult {
  const trendScore = Math.min(100, Math.max(0, input.trendScore || 75));
  
  // SEO score (0-100)
  const seoScore = input.seo ? 88 : (input.targetKeywords && input.targetKeywords.length > 0 ? 70 : 50);
  
  // Research score (0-100)
  const researchScore = input.researchSummary ? 85 : 65;
  
  // Prediction Score dari CTR median riwayat (model T4). Retensi tidak lagi
  // dipakai: tidak ada data retensi historis untuk prediksi kandidat (null).
  // CTR dari T4 selalu berupa angka bila prediksi ada; ?? 0 hanya penjaga tipe.
  const predictionScore = Math.min(100, Math.round(((prediction.expectedCTR.expected ?? 0) / 12) * 100));
  
  // Confidence score
  const confidenceScore = confidence.confidenceScore;
  
  // Historical score
  const historicalScore = confidence.breakdown.historicalSimilarity;
  
  // Competition score
  const competitionScore = evaluation.scores.competition;
  
  // Novelty score
  const noveltyScore = evaluation.scores.novelty;
  
  // Virality score
  const viralityScore = evaluation.scores.virality;
  
  // Monetization score
  const monetizationScore = evaluation.scores.monetizationPotential;

  const components: ScoreComponentBreakdown = {
    trendScore,
    seoScore,
    researchScore,
    predictionScore,
    confidenceScore,
    historicalScore,
    competitionScore,
    noveltyScore,
    viralityScore,
    monetizationScore
  };

  let w = {
    trendScore: 0.10,
    seoScore: 0.10,
    researchScore: 0.10,
    predictionScore: 0.15,
    confidenceScore: 0.15,
    historicalScore: 0.10,
    competitionScore: 0.10,
    noveltyScore: 0.10,
    viralityScore: 0.05,
    monetizationScore: 0.05
  };

  try {
    const opt = getOptimalScoringWeights();
    if (opt && opt.weights) w = opt.weights;
  } catch (e) {
    // fallback
  }

  // Master Score Formula (Normalized Weights sum to 1.0)
  const overallScore = Math.round(
    trendScore * w.trendScore +
    seoScore * w.seoScore +
    researchScore * w.researchScore +
    predictionScore * w.predictionScore +
    confidenceScore * w.confidenceScore +
    historicalScore * w.historicalScore +
    competitionScore * w.competitionScore +
    noveltyScore * w.noveltyScore +
    viralityScore * w.viralityScore +
    monetizationScore * w.monetizationScore
  );

  let tier: 'EXCELLENT' | 'GOOD' | 'MODERATE' | 'WEAK' = 'WEAK';
  if (overallScore >= 80) tier = 'EXCELLENT';
  else if (overallScore >= 68) tier = 'GOOD';
  else if (overallScore >= 50) tier = 'MODERATE';

  const summary = `Candidate scored ${overallScore}/100 (${tier} tier) combining trend strength (${trendScore}), prediction metrics (${predictionScore}), and confidence (${confidenceScore}).`;

  return {
    candidateId: input.candidateId,
    calculatedAt: new Date().toISOString(),
    overallScore,
    tier,
    components,
    summary
  };
}
