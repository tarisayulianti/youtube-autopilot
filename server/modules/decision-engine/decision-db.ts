import { getDB, saveDB } from '../../db.js';

export interface DecisionCandidateRecord {
  id: string; // Candidate ID or Content Factory Job ID
  jobId?: string;
  topic: string;
  targetKeywords: string[];
  createdAt: string;
  updatedAt: string;
  status: 'EVALUATING' | 'APPROVED' | 'REJECTED' | 'REGENERATING' | 'SCHEDULED' | 'PENDING';
  candidateInput: any;
}

export interface DecisionResultRecord {
  candidateId: string;
  jobId?: string;
  evaluatedAt: string;
  overallScore: number; // 0-100
  tier: 'EXCELLENT' | 'GOOD' | 'MODERATE' | 'WEAK';
  status: 'APPROVED' | 'REJECTED' | 'REGENERATING' | 'SCHEDULED';
  evaluationDetails: any;
  scoreBreakdown: any;
  prediction: any;
  confidence: any;
  strategy: any;
  abTest: any;
  regeneration: any;
  reasoning: string[];
}

export interface DecisionPredictionRecord {
  candidateId: string;
  predictedAt: string;
  metrics: {
    // Field angka boleh null = tidak ada dasar historis (bukan 0, bukan karangan).
    expectedViews: { expected: number | null; minimum: number | null; maximum: number | null; confidenceInterval: string };
    expectedCTR: { expected: number | null; minimum: number | null; maximum: number | null; confidenceInterval: string };
    expectedRetention: { expected: number | null; minimum: number | null; maximum: number | null; confidenceInterval: string };
    expectedWatchTime: { expected: number | null; minimum: number | null; maximum: number | null; confidenceInterval: string };
    expectedRPM: { expected: number | null; minimum: number | null; maximum: number | null; confidenceInterval: string };
    expectedRevenue: { expected: number | null; minimum: number | null; maximum: number | null; confidenceInterval: string };
    expectedSubscriberGrowth: { expected: number | null; minimum: number | null; maximum: number | null; confidenceInterval: string };
    expectedEngagement: { expected: number | null; minimum: number | null; maximum: number | null; confidenceInterval: string };
    expectedComments: { expected: number | null; minimum: number | null; maximum: number | null; confidenceInterval: string };
    expectedShares: { expected: number | null; minimum: number | null; maximum: number | null; confidenceInterval: string };
    expectedImpressionGrowth: { expected: number | null; minimum: number | null; maximum: number | null; confidenceInterval: string };
  };
}

export interface DecisionStrategyRecord {
  candidateId: string;
  action: 'Should Publish' | 'Should Delay' | 'Should Reject' | 'Should Schedule' | 'Should Regenerate' | 'Should A/B Test' | 'Should Boost' | 'Should Archive';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  optimalPublishTime: string;
  bestAudienceWindow: string;
  selectedTitle: {
    winner: string;
    runnerUp: string;
    confidence: number;
    reasoning: string;
  };
  selectedThumbnail: {
    winnerConcept: string;
    expectedCTR: number;
    // null = tidak ada dasar data untuk klaim lift.
    expectedLift: number | null;
    needRegeneration: boolean;
    needABTest: boolean;
  };
  scriptDecision: {
    // null = tidak ada analisis naskah nyata yang mengukur nilai ini.
    hookRating: number | null;
    storyFlowRating: number | null;
    retentionRisk: string;
    action: 'ACCEPT' | 'IMPROVE' | 'REGENERATE';
  };
  voiceDecision: {
    // null = tidak ada analisis audio nyata yang mengukur nilai ini.
    voiceQuality: number | null;
    action: 'ACCEPT' | 'REGENERATE';
  };
}

export interface DecisionHistoryEntry {
  id: string;
  candidateId: string;
  timestamp: string;
  stage: string;
  action: string;
  reasoning: string;
  level: 'INFO' | 'WARN' | 'SUCCESS';
}

/**
 * Initializes and retrieves decision engine tables in local DB
 */
export function getDecisionCandidates(): DecisionCandidateRecord[] {
  const db = getDB() as any;
  if (!db.decisionCandidates) {
    db.decisionCandidates = [];
    saveDB(db);
  }
  return db.decisionCandidates;
}

export function getDecisionResults(): DecisionResultRecord[] {
  const db = getDB() as any;
  if (!db.decisionResults) {
    db.decisionResults = [];
    saveDB(db);
  }
  return db.decisionResults;
}

export function getDecisionPredictions(): DecisionPredictionRecord[] {
  const db = getDB() as any;
  if (!db.decisionPredictions) {
    db.decisionPredictions = [];
    saveDB(db);
  }
  return db.decisionPredictions;
}

export function getDecisionStrategies(): DecisionStrategyRecord[] {
  const db = getDB() as any;
  if (!db.decisionStrategies) {
    db.decisionStrategies = [];
    saveDB(db);
  }
  return db.decisionStrategies;
}

export function getDecisionHistory(): DecisionHistoryEntry[] {
  const db = getDB() as any;
  if (!db.decisionHistory) {
    db.decisionHistory = [];
    saveDB(db);
  }
  return db.decisionHistory;
}

export function saveDecisionCandidate(record: DecisionCandidateRecord): void {
  const candidates = getDecisionCandidates();
  const idx = candidates.findIndex((c) => c.id === record.id);
  if (idx >= 0) {
    candidates[idx] = { ...candidates[idx], ...record, updatedAt: new Date().toISOString() };
  } else {
    candidates.push(record);
  }
  const db = getDB() as any;
  db.decisionCandidates = candidates;
  saveDB(db);
}

export function saveDecisionResult(result: DecisionResultRecord): void {
  const results = getDecisionResults();
  const idx = results.findIndex((r) => r.candidateId === result.candidateId);
  if (idx >= 0) {
    results[idx] = result;
  } else {
    results.push(result);
  }
  const db = getDB() as any;
  db.decisionResults = results;
  saveDB(db);
}

export function saveDecisionPrediction(prediction: DecisionPredictionRecord): void {
  const predictions = getDecisionPredictions();
  const idx = predictions.findIndex((p) => p.candidateId === prediction.candidateId);
  if (idx >= 0) {
    predictions[idx] = prediction;
  } else {
    predictions.push(prediction);
  }
  const db = getDB() as any;
  db.decisionPredictions = predictions;
  saveDB(db);
}

export function saveDecisionStrategy(strategy: DecisionStrategyRecord): void {
  const strategies = getDecisionStrategies();
  const idx = strategies.findIndex((s) => s.candidateId === strategy.candidateId);
  if (idx >= 0) {
    strategies[idx] = strategy;
  } else {
    strategies.push(strategy);
  }
  const db = getDB() as any;
  db.decisionStrategies = strategies;
  saveDB(db);
}

export function addDecisionHistory(
  candidateId: string,
  stage: string,
  action: string,
  reasoning: string,
  level: 'INFO' | 'WARN' | 'SUCCESS' = 'INFO'
): void {
  const history = getDecisionHistory();
  const entry: DecisionHistoryEntry = {
    id: `dh-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    candidateId,
    timestamp: new Date().toISOString(),
    stage,
    action,
    reasoning,
    level
  };
  history.push(entry);
  const db = getDB() as any;
  db.decisionHistory = history;
  saveDB(db);
}

export function getDecisionResultByCandidateId(candidateId: string): DecisionResultRecord | undefined {
  return getDecisionResults().find((r) => r.candidateId === candidateId || r.jobId === candidateId);
}
