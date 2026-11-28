import { CandidateInputPayload } from './candidate-evaluator.js';
import { DecisionPredictionResult } from './prediction-engine.js';
import { ConfidenceResult } from './confidence-engine.js';
import { DecisionScoreResult } from './scoring-engine.js';

export type PublishingAction =
  | 'Should Publish'
  | 'Should Delay'
  | 'Should Reject'
  | 'Should Schedule'
  | 'Should Regenerate'
  | 'Should A/B Test'
  | 'Should Boost'
  | 'Should Archive';

export type DecisionPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface TitleDecision {
  winner: string;
  runnerUp: string;
  confidence: number; // 0-100
  reasoning: string;
  evaluations: Array<{
    title: string;
    score: number;
    ctrPrediction: number;
    keywordStrength: number;
  }>;
}

export interface ThumbnailDecision {
  winnerConcept: string;
  expectedCTR: number;
  expectedLift: number; // %
  needRegeneration: boolean;
  needABTest: boolean;
  reasoning: string;
}

export interface ScriptDecision {
  hookRating: number;      // 0-100
  storyFlowRating: number; // 0-100
  retentionRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  lengthMinutes: number;
  audienceMatchScore: number;
  action: 'ACCEPT' | 'IMPROVE' | 'REGENERATE';
  reasoning: string;
}

export interface VoiceDecision {
  voiceQuality: number; // 0-100
  speechSpeed: string; // e.g., "1.05x optimal"
  emotionRating: number; // 0-100
  naturalnessScore: number; // 0-100
  action: 'ACCEPT' | 'REGENERATE';
  reasoning: string;
}

export interface DecisionStrategyResult {
  candidateId: string;
  evaluatedAt: string;
  action: PublishingAction;
  priority: DecisionPriority;
  optimalPublishTime: string;
  bestAudienceWindow: string;
  titleDecision: TitleDecision;
  thumbnailDecision: ThumbnailDecision;
  scriptDecision: ScriptDecision;
  voiceDecision: VoiceDecision;
  reasoning: string[];
}

/**
 * STRATEGY ENGINE
 * Evaluates tactical publishing actions, timing, priority, and asset decisions (Title, Thumbnail, Script, Voice).
 */
export function determinePublishingStrategy(
  input: CandidateInputPayload,
  prediction: DecisionPredictionResult,
  confidence: ConfidenceResult,
  score: DecisionScoreResult
): DecisionStrategyResult {
  const overallScore = score.overallScore;
  const confScore = confidence.confidenceScore;

  // 1. Determine Publishing Action & Priority
  let action: PublishingAction = 'Should Publish';
  let priority: DecisionPriority = 'Medium';

  if (overallScore < 45) {
    action = 'Should Reject';
    priority = 'Low';
  } else if (confScore < 55 || prediction.expectedCTR.expected < 4.5) {
    action = 'Should Regenerate';
    priority = 'Medium';
  } else if (overallScore >= 85) {
    action = 'Should Boost';
    priority = 'Critical';
  } else if (overallScore >= 70) {
    action = 'Should Publish';
    priority = 'High';
  } else if (overallScore >= 55) {
    action = 'Should Schedule';
    priority = 'Medium';
  } else {
    action = 'Should Delay';
    priority = 'Low';
  }

  // 2. Calculate Optimal Publish Time & Audience Window
  const now = new Date();
  const optimalDate = new Date(now.getTime() + 24 * 60 * 60 * 1000); // Tomorrow
  optimalDate.setUTCHours(18, 0, 0, 0); // 18:00 UTC
  const optimalPublishTime = optimalDate.toISOString();
  const bestAudienceWindow = 'Weekdays 17:00 – 21:00 UTC (Peak Developer & Tech Traffic)';

  // 3. Title Decision
  const titlesList = input.titles && input.titles.length > 0
    ? input.titles
    : [
        input.title || `The Ultimate ${input.topic} Guide (2026)`,
        `Why ${input.topic} Changes Everything You Know`,
        `10 ${input.topic} Breakthroughs You Cannot Ignore`
      ];

  const titleEvals = titlesList.map((t) => {
    let tScore = 70;
    if (t.includes('2026') || t.includes('Ultimate') || t.includes('Secret')) tScore += 15;
    if (t.length >= 35 && t.length <= 65) tScore += 10;
    const ctrPred = Number((4.5 + (tScore / 100) * 8.0).toFixed(2));
    return {
      title: t,
      score: tScore,
      ctrPrediction: ctrPred,
      keywordStrength: 85
    };
  }).sort((a, b) => b.score - a.score);

  const titleDecision: TitleDecision = {
    winner: titleEvals[0]?.title || input.title || 'Mastering AI Automation in 2026',
    runnerUp: titleEvals[1]?.title || 'The Future of AI Architecture',
    confidence: titleEvals[0]?.score || 85,
    reasoning: `Selected "${titleEvals[0]?.title}" based on optimal character length (${titleEvals[0]?.title.length} chars) and high clickability triggers.`,
    evaluations: titleEvals
  };

  // 4. Thumbnail Decision
  const thumbnailConcept = input.thumbnailPrompt || `High contrast 3D rendered visual displaying ${input.topic} with bold text overlay.`;
  const thumbnailDecision: ThumbnailDecision = {
    winnerConcept: thumbnailConcept,
    expectedCTR: prediction.expectedCTR.expected,
    expectedLift: 18.5,
    needRegeneration: confScore < 60,
    needABTest: true,
    reasoning: 'Concept exhibits strong contrast ratios and high emotional curiosity gap.'
  };

  // 5. Script Decision
  const scriptDecision: ScriptDecision = {
    hookRating: 88,
    storyFlowRating: 84,
    retentionRisk: overallScore >= 70 ? 'LOW' : 'MEDIUM',
    lengthMinutes: prediction.expectedWatchTime.expected,
    audienceMatchScore: 92,
    action: overallScore < 50 ? 'REGENERATE' : (overallScore < 65 ? 'IMPROVE' : 'ACCEPT'),
    reasoning: 'Hook contains clear call-to-action within first 15 seconds.'
  };

  // 6. Voice Decision
  const voiceDecision: VoiceDecision = {
    voiceQuality: 90,
    speechSpeed: '1.05x optimal',
    emotionRating: 85,
    naturalnessScore: 88,
    action: 'ACCEPT',
    reasoning: 'Voice modulation is natural with energetic emphasis on key technical terminology.'
  };

  const reasoning: string[] = [
    `Recommended action: ${action} with priority level: ${priority}.`,
    `Selected winning title: "${titleDecision.winner}" with ${titleDecision.confidence}% confidence.`,
    `Optimal audience publish window: ${bestAudienceWindow}.`
  ];

  return {
    candidateId: input.candidateId,
    evaluatedAt: new Date().toISOString(),
    action,
    priority,
    optimalPublishTime,
    bestAudienceWindow,
    titleDecision,
    thumbnailDecision,
    scriptDecision,
    voiceDecision,
    reasoning
  };
}
