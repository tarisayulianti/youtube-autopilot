import { CandidateInputPayload, evaluateCandidateDimensions, CandidateEvaluationResult } from './candidate-evaluator.js';
import { predictCandidatePerformance, DecisionPredictionResult } from './prediction-engine.js';
import { calculateCandidateConfidence, ConfidenceResult } from './confidence-engine.js';
import { computeDecisionScore, DecisionScoreResult } from './scoring-engine.js';
import { determinePublishingStrategy, DecisionStrategyResult } from './strategy-engine.js';
import { generateABTestRecommendations, ABTestRecommendation } from './abtest-engine.js';
import { evaluateCandidateRegeneration, RegenerationDecision } from './regeneration-engine.js';
import { rankCandidates, RankedCandidate } from './ranking-engine.js';
import {
  saveDecisionCandidate,
  saveDecisionResult,
  saveDecisionPrediction,
  saveDecisionStrategy,
  addDecisionHistory,
  getDecisionResultByCandidateId,
  DecisionResultRecord
} from './decision-db.js';

export interface ComprehensiveDecisionResult {
  candidateId: string;
  jobId?: string;
  topic: string;
  evaluatedAt: string;
  overallScore: number;
  tier: 'EXCELLENT' | 'GOOD' | 'MODERATE' | 'WEAK';
  status: 'APPROVED' | 'REJECTED' | 'REGENERATING' | 'SCHEDULED';
  evaluation: CandidateEvaluationResult;
  prediction: DecisionPredictionResult;
  confidence: ConfidenceResult;
  scoreBreakdown: DecisionScoreResult;
  strategy: DecisionStrategyResult;
  abTest: ABTestRecommendation;
  regeneration: RegenerationDecision;
  reasoning: string[];
}

/**
 * DECISION ENGINE ORCHESTRATOR
 * Primary entry point for AI Decision Intelligence evaluating candidate payloads from Content Factory.
 */
export async function evaluateDecisionCandidate(input: CandidateInputPayload): Promise<ComprehensiveDecisionResult | null> {
  const startTime = Date.now();
  console.log(`[DECISION ENGINE] Evaluating candidate: ${input.candidateId} (Topic: "${input.topic}")`);

  // Step 1: Candidate Evaluation Across 10 Dimensions
  const evaluation = evaluateCandidateDimensions(input);

  // Step 2: Predictive Estimation (model T4 — median + IQR riwayat channel).
  // null = data riwayat belum cukup → evaluasi DITOLAK, tidak ada yang disimpan.
  const prediction = predictCandidatePerformance(input, evaluation);
  if (prediction === null) {
    console.log(`[DECISION ENGINE] Candidate ${input.candidateId} rejected: insufficient historical data for prediction.`);
    return null;
  }

  // Step 3: Confidence Score & Variance Analysis
  const confidence = calculateCandidateConfidence(input, evaluation, prediction);

  // Step 4: Multi-Objective Decision Score Synthesis (0-100)
  const scoreBreakdown = computeDecisionScore(input, evaluation, prediction, confidence);

  // Step 5: Tactical Publishing Strategy & Asset Decisions (Title, Thumbnail, Script, Voice)
  const strategy = determinePublishingStrategy(input, prediction, confidence, scoreBreakdown);

  // Step 6: A/B Testing Recommendations
  const abTest = generateABTestRecommendations(input, strategy);

  // Step 7: Regeneration Evaluation
  const regeneration = evaluateCandidateRegeneration(input, prediction, confidence, scoreBreakdown, strategy, 0);

  // Determine final status
  let status: 'APPROVED' | 'REJECTED' | 'REGENERATING' | 'SCHEDULED' = 'APPROVED';
  if (strategy.action === 'Should Reject' || scoreBreakdown.overallScore < 45) {
    status = 'REJECTED';
  } else if (regeneration.shouldRegenerate) {
    status = 'REGENERATING';
  } else if (strategy.action === 'Should Schedule') {
    status = 'SCHEDULED';
  }

  const reasoning = [
    `Evaluation complete in ${Date.now() - startTime}ms.`,
    ...scoreBreakdown.summary.split('. '),
    ...strategy.reasoning
  ];

  // Persist to DB
  saveDecisionCandidate({
    id: input.candidateId,
    jobId: input.jobId,
    topic: input.topic,
    targetKeywords: input.targetKeywords || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status,
    candidateInput: input
  });

  const dbResult: DecisionResultRecord = {
    candidateId: input.candidateId,
    jobId: input.jobId,
    evaluatedAt: new Date().toISOString(),
    overallScore: scoreBreakdown.overallScore,
    tier: scoreBreakdown.tier,
    status,
    evaluationDetails: evaluation,
    scoreBreakdown: scoreBreakdown.components,
    prediction,
    confidence,
    strategy,
    abTest,
    regeneration,
    reasoning
  };

  saveDecisionResult(dbResult);

  saveDecisionPrediction({
    candidateId: input.candidateId,
    predictedAt: new Date().toISOString(),
    metrics: {
      expectedViews: prediction.expectedViews,
      expectedCTR: prediction.expectedCTR,
      expectedRetention: prediction.expectedRetention,
      expectedWatchTime: prediction.expectedWatchTime,
      expectedRPM: prediction.expectedRPM,
      expectedRevenue: prediction.expectedRevenue,
      expectedSubscriberGrowth: prediction.expectedSubscriberGrowth,
      expectedEngagement: prediction.expectedEngagement,
      expectedComments: prediction.expectedComments,
      expectedShares: prediction.expectedShares,
      expectedImpressionGrowth: prediction.expectedImpressionGrowth
    }
  });

  saveDecisionStrategy({
    candidateId: input.candidateId,
    action: strategy.action,
    priority: strategy.priority,
    optimalPublishTime: strategy.optimalPublishTime,
    bestAudienceWindow: strategy.bestAudienceWindow,
    selectedTitle: {
      winner: strategy.titleDecision.winner,
      runnerUp: strategy.titleDecision.runnerUp,
      confidence: strategy.titleDecision.confidence,
      reasoning: strategy.titleDecision.reasoning
    },
    selectedThumbnail: {
      winnerConcept: strategy.thumbnailDecision.winnerConcept,
      expectedCTR: strategy.thumbnailDecision.expectedCTR,
      expectedLift: strategy.thumbnailDecision.expectedLift,
      needRegeneration: strategy.thumbnailDecision.needRegeneration,
      needABTest: strategy.thumbnailDecision.needABTest
    },
    scriptDecision: {
      hookRating: strategy.scriptDecision.hookRating,
      storyFlowRating: strategy.scriptDecision.storyFlowRating,
      retentionRisk: strategy.scriptDecision.retentionRisk,
      action: strategy.scriptDecision.action
    },
    voiceDecision: {
      voiceQuality: strategy.voiceDecision.voiceQuality,
      action: strategy.voiceDecision.action
    }
  });

  addDecisionHistory(
    input.candidateId,
    'DECISION_EVALUATION',
    status,
    `Candidate evaluated with score ${scoreBreakdown.overallScore}/100. Strategy action: ${strategy.action}.`,
    status === 'REJECTED' ? 'WARN' : 'SUCCESS'
  );

  console.log(`[DECISION ENGINE] Candidate ${input.candidateId} evaluated -> Status: ${status} (Score: ${scoreBreakdown.overallScore}/100)`);

  return {
    candidateId: input.candidateId,
    jobId: input.jobId,
    topic: input.topic,
    evaluatedAt: new Date().toISOString(),
    overallScore: scoreBreakdown.overallScore,
    tier: scoreBreakdown.tier,
    status,
    evaluation,
    prediction,
    confidence,
    scoreBreakdown,
    strategy,
    abTest,
    regeneration,
    reasoning
  };
}

/**
 * Convenience handler evaluating a Content Factory Job output directly
 */
export async function processContentFactoryJobCandidate(job: any): Promise<ComprehensiveDecisionResult | null> {
  const output = job.output || {};
  const topic = job.input?.topicHint || output.ideaResult?.videoTitle || 'AI Technology';
  const candidateInput: CandidateInputPayload = {
    candidateId: `cand-${job.id || Date.now()}`,
    jobId: job.id,
    topic,
    targetKeywords: job.input?.targetKeywords || output.seoResult?.seoKeywords || [],
    trendScore: output.trendResult?.trendingScore || 80,
    researchSummary: output.researchResult?.summary || '',
    title: output.ideaResult?.videoTitle || '',
    titles: output.ideaResult?.alternativeTitles || [],
    script: output.scriptResult || {},
    seo: output.seoResult || {},
    thumbnailPrompt: output.thumbnailResult?.promptConcept || '',
    voiceParams: output.voiceResult || {}
  };

  return await evaluateDecisionCandidate(candidateInput);
}

export { rankCandidates };
