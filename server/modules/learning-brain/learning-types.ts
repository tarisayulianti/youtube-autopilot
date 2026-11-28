export type PatternType =
  | 'CTR Pattern'
  | 'Retention Pattern'
  | 'Watch Time Pattern'
  | 'Audience Pattern'
  | 'SEO Pattern'
  | 'Publishing Pattern'
  | 'Thumbnail Pattern';

export interface BrainPattern {
  patternId: string;
  patternType: PatternType;
  title: string;
  description: string;
  confidenceScore: number; // 0 to 1 scale
  sampleSize: number;
  correlationMetric: string; // e.g., "r = 0.82" or "+18% improvement"
  recommendedAction: string;
  createdAt: string;
  updatedAt: string;
}

export interface BrainInsight {
  insightId: string;
  title: string;
  description: string;
  category: 'efficiency' | 'growth' | 'audience' | 'content';
  impactPercent: number; // e.g., +23, -10
  applicableTo: string; // e.g., "Titles", "Hooks (0-30s)", "Publishing Time"
  confidenceScore: number;
  createdTime: string;
}

export interface BrainTrainingRun {
  runId: string;
  startedAt: string;
  completedAt?: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  recordsAnalyzed: number;
  patternsDiscovered: number;
  insightsGenerated: number;
  error?: string;
  isIncremental: boolean;
}

export interface BrainMetaPattern {
  metaPatternId: string;
  title: string;
  description: string;
  supportCount: number;
  confidenceScore: number;
  impactScore: number;
  createdAt: string;
}

export interface BrainPatternValidation {
  validationId: string;
  patternId: string;
  patternTitle: string;
  executed: boolean;
  actualResult: string;
  predictionError: number; // e.g., deviation percent
  accuracyScore: number; // 0 to 100
  validatedAt: string;
}

export interface BrainScore {
  accuracy: number;
  confidence: number;
  freshness: number;
  drift: number;
  health: number;
  calculatedAt: string;
}

export interface BrainNode {
  nodeId: string;
  label: string;
  nodeType: 'pattern' | 'metric' | 'outcome' | 'action';
  nodeWeight: number; // weight value (e.g. 0.1 to 1.0)
  confidenceScore: number;
}

export interface BrainRelationship {
  sourceNode: string;
  targetNode: string;
  strength: number; // 0.1 to 1.0 representing edge strength
  direction: string; // e.g., "amplifies", "targets", "increases"
}

export interface CreatorDecision {
  decisionId: string;
  recommendationId: string;
  title: string;
  creatorChoice: string; // e.g., "Accepted", "Rejected", "Modified"
  brainSuggestion: string; // e.g., "Increase Contrast", "Move publishing to 19:00"
  winner: 'creator' | 'brain' | 'tie';
  accuracyDelta: number; // e.g. change in metric, like +4.2% CTR
  decidedAt: string;
}

export interface CreatorBehaviorPattern {
  behaviorId: string;
  title: string;
  description: string;
  tendency: string; // "prefers education", "rejects clickbait", etc.
  confidenceScore: number; // 0-100%
  drift: number; // behavioral drift metric
  profileRating: string; // profile evaluation level
  updatedAt: string;
}

export interface LearningBrainDB {
  brain_patterns: BrainPattern[];
  brain_insights: BrainInsight[];
  brain_training_runs: BrainTrainingRun[];
  brain_meta_patterns?: BrainMetaPattern[];
  brain_pattern_validations?: BrainPatternValidation[];
  brain_scores?: BrainScore[];
  brain_nodes?: BrainNode[];
  brain_relationships?: BrainRelationship[];
  creator_decisions?: CreatorDecision[];
  creator_behavior_patterns?: CreatorBehaviorPattern[];
}
