import { getDB, saveDB } from '../../db.js';
import { 
  LearningBrainDB, 
  BrainPattern, 
  BrainInsight, 
  BrainTrainingRun,
  BrainMetaPattern,
  BrainPatternValidation,
  BrainScore,
  BrainNode,
  BrainRelationship,
  CreatorDecision,
  CreatorBehaviorPattern
} from './learning-types.js';

export function getLearningBrainDB(): LearningBrainDB {
  const db = getDB() as any;
  
  if (!db.brain_patterns) {
    db.brain_patterns = [];
  }
  if (!db.brain_insights) {
    db.brain_insights = [];
  }
  if (!db.brain_training_runs) {
    db.brain_training_runs = [];
  }
  if (!db.brain_meta_patterns) {
    db.brain_meta_patterns = [];
  }
  if (!db.brain_pattern_validations) {
    db.brain_pattern_validations = [];
  }
  if (!db.brain_scores) {
    db.brain_scores = [];
  }
  if (!db.brain_nodes) {
    db.brain_nodes = [];
  }
  if (!db.brain_relationships) {
    db.brain_relationships = [];
  }
  if (!db.creator_decisions) {
    db.creator_decisions = [];
  }
  if (!db.creator_behavior_patterns) {
    db.creator_behavior_patterns = [];
  }
  
  return {
    brain_patterns: db.brain_patterns,
    brain_insights: db.brain_insights,
    brain_training_runs: db.brain_training_runs,
    brain_meta_patterns: db.brain_meta_patterns,
    brain_pattern_validations: db.brain_pattern_validations,
    brain_scores: db.brain_scores,
    brain_nodes: db.brain_nodes,
    brain_relationships: db.brain_relationships,
    creator_decisions: db.creator_decisions,
    creator_behavior_patterns: db.creator_behavior_patterns
  };
}

export function saveLearningBrainDB(data: Partial<LearningBrainDB>): void {
  const db = getDB() as any;
  
  if (data.brain_patterns) db.brain_patterns = data.brain_patterns;
  if (data.brain_insights) db.brain_insights = data.brain_insights;
  if (data.brain_training_runs) db.brain_training_runs = data.brain_training_runs;
  if (data.brain_meta_patterns) db.brain_meta_patterns = data.brain_meta_patterns;
  if (data.brain_pattern_validations) db.brain_pattern_validations = data.brain_pattern_validations;
  if (data.brain_scores) db.brain_scores = data.brain_scores;
  if (data.brain_nodes) db.brain_nodes = data.brain_nodes;
  if (data.brain_relationships) db.brain_relationships = data.brain_relationships;
  if (data.creator_decisions) db.creator_decisions = data.creator_decisions;
  if (data.creator_behavior_patterns) db.creator_behavior_patterns = data.creator_behavior_patterns;
  
  saveDB(db);
}

// Data interaction helpers
export function getPatterns(): BrainPattern[] {
  return getLearningBrainDB().brain_patterns;
}

export function savePatterns(patterns: BrainPattern[]): void {
  const db = getLearningBrainDB();
  db.brain_patterns = patterns;
  saveLearningBrainDB(db);
}

export function getInsights(): BrainInsight[] {
  return getLearningBrainDB().brain_insights;
}

export function saveInsights(insights: BrainInsight[]): void {
  const db = getLearningBrainDB();
  db.brain_insights = insights;
  saveLearningBrainDB(db);
}

export function getTrainingRuns(): BrainTrainingRun[] {
  return getLearningBrainDB().brain_training_runs;
}

export function addTrainingRun(run: BrainTrainingRun): void {
  const db = getLearningBrainDB();
  db.brain_training_runs.push(run);
  saveLearningBrainDB(db);
}

export function updateTrainingRun(id: string, updates: Partial<BrainTrainingRun>): void {
  const db = getLearningBrainDB();
  const index = db.brain_training_runs.findIndex((r) => r.runId === id);
  if (index >= 0) {
    db.brain_training_runs[index] = { ...db.brain_training_runs[index], ...updates };
    saveLearningBrainDB(db);
  }
}

// Evolution Collection Helpers
export function getMetaPatterns(): BrainMetaPattern[] {
  return getLearningBrainDB().brain_meta_patterns || [];
}

export function saveMetaPatterns(metaPatterns: BrainMetaPattern[]): void {
  const db = getLearningBrainDB();
  db.brain_meta_patterns = metaPatterns;
  saveLearningBrainDB(db);
}

export function getPatternValidations(): BrainPatternValidation[] {
  return getLearningBrainDB().brain_pattern_validations || [];
}

export function savePatternValidations(validations: BrainPatternValidation[]): void {
  const db = getLearningBrainDB();
  db.brain_pattern_validations = validations;
  saveLearningBrainDB(db);
}

export function getBrainScores(): BrainScore[] {
  return getLearningBrainDB().brain_scores || [];
}

export function saveBrainScores(scores: BrainScore[]): void {
  const db = getLearningBrainDB();
  db.brain_scores = scores;
  saveLearningBrainDB(db);
}

// Knowledge Graph Helpers
export function getBrainNodes(): BrainNode[] {
  return getLearningBrainDB().brain_nodes || [];
}

export function saveBrainNodes(nodes: BrainNode[]): void {
  const db = getLearningBrainDB();
  db.brain_nodes = nodes;
  saveLearningBrainDB(db);
}

export function getBrainRelationships(): BrainRelationship[] {
  return getLearningBrainDB().brain_relationships || [];
}

export function saveBrainRelationships(rels: BrainRelationship[]): void {
  const db = getLearningBrainDB();
  db.brain_relationships = rels;
  saveLearningBrainDB(db);
}

// Decision Memory Helpers
export function getCreatorDecisions(): CreatorDecision[] {
  return getLearningBrainDB().creator_decisions || [];
}

export function saveCreatorDecisions(decisions: CreatorDecision[]): void {
  const db = getLearningBrainDB();
  db.creator_decisions = decisions;
  saveLearningBrainDB(db);
}

// Creator Behavior Helpers
export function getCreatorBehaviorPatterns(): CreatorBehaviorPattern[] {
  return getLearningBrainDB().creator_behavior_patterns || [];
}

export function saveCreatorBehaviorPatterns(patterns: CreatorBehaviorPattern[]): void {
  const db = getLearningBrainDB();
  db.creator_behavior_patterns = patterns;
  saveLearningBrainDB(db);
}
