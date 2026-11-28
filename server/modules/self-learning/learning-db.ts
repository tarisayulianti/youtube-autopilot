import { getDB, saveDB } from '../../db.js';

export interface ActualVideoMetrics {
  candidateId: string;
  videoId?: string;
  jobId?: string;
  collectedAt: string;
  views: number;
  ctr: number; // percentage e.g. 9.5
  retention: number; // percentage e.g. 64.0
  averageWatchTime: number; // minutes
  rpm: number; // USD $
  revenue: number; // USD $
  subscribers: number;
  likes: number;
  comments: number;
  shares: number;
  impressions: number;
}

export interface MetricDifference {
  metricName: string;
  predicted: number;
  actual: number;
  absoluteError: number;
  relativeError: number;
  percentageError: number;
}

export interface PredictionComparison {
  candidateId: string;
  comparedAt: string;
  differences: MetricDifference[];
  overallAccuracyScore: number; // 0-100
}

export interface ErrorDiagnostics {
  calculatedAt: string;
  overallPredictionError: number; // e.g. 8.5%
  predictionAccuracy: number; // 100 - error e.g. 91.5%
  ctrAccuracy: number;
  retentionAccuracy: number;
  revenueAccuracy: number;
  rpmAccuracy: number;
  confidenceAccuracy: number;
  modelStability: number; // 0-100
  confidenceDrift: number; // e.g. +1.2 or -2.4
  predictionDrift: number;
}

export interface WeightTable {
  version: number;
  updatedAt: string;
  weights: {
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
  };
}

export interface KnowledgeItem {
  id: string;
  category: 'Titles' | 'Thumbnails' | 'Timing' | 'Topics' | 'Audience' | 'CTR' | 'Retention' | 'Revenue' | 'Seasonality' | 'Competition';
  title: string;
  insight: string;
  confidence: number; // 0-100
  frequency: number;
  source: string;
  version: number;
  updatedAt: string;
}

export interface LearningSessionRecord {
  id: string;
  startedAt: string;
  completedAt: string;
  candidatesProcessed: number;
  averageAccuracy: number;
  weightsUpdated: boolean;
  knowledgeAdded: number;
  status: 'COMPLETED' | 'FAILED' | 'IN_PROGRESS';
  notes: string;
}

export function getActualMetrics(): ActualVideoMetrics[] {
  const db = getDB() as any;
  if (!db.learningActualMetrics) {
    db.learningActualMetrics = [];
    saveDB(db);
  }
  return db.learningActualMetrics;
}

export function getPredictionComparisons(): PredictionComparison[] {
  const db = getDB() as any;
  if (!db.learningComparisons) {
    db.learningComparisons = [];
    saveDB(db);
  }
  return db.learningComparisons;
}

export function getErrorDiagnostics(): ErrorDiagnostics[] {
  const db = getDB() as any;
  if (!db.learningErrorDiagnostics) {
    db.learningErrorDiagnostics = [];
    saveDB(db);
  }
  return db.learningErrorDiagnostics;
}

export function getWeightTables(): WeightTable[] {
  const db = getDB() as any;
  if (!db.learningWeightTables || db.learningWeightTables.length === 0) {
    db.learningWeightTables = [
      {
        version: 1,
        updatedAt: new Date().toISOString(),
        weights: {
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
        }
      }
    ];
    saveDB(db);
  }
  return db.learningWeightTables;
}

export function getKnowledgeBase(): KnowledgeItem[] {
  const db = getDB() as any;
  if (!db.learningKnowledgeBase) {
    db.learningKnowledgeBase = [
      {
        id: 'kn-1',
        category: 'Titles',
        title: 'Emotional Curiosity Hooks',
        insight: 'Titles featuring emotional intrigue or numbers boost CTR by +23.9%.',
        confidence: 92,
        frequency: 18,
        source: 'YouTube Performance Comparator',
        version: 1,
        updatedAt: new Date().toISOString()
      },
      {
        id: 'kn-2',
        category: 'Thumbnails',
        title: 'Glowing Neural Network Overlay',
        insight: '3D glowing network graphics behind human subjects yield 10.6% CTR vs 8.8% typography only.',
        confidence: 89,
        frequency: 14,
        source: 'Thumbnail A/B Test Learning',
        version: 1,
        updatedAt: new Date().toISOString()
      },
      {
        id: 'kn-3',
        category: 'Timing',
        title: 'Peak Weekday Publish Window',
        insight: 'Publishing at 18:00 UTC on Tuesday and Thursday generates highest initial velocity.',
        confidence: 94,
        frequency: 26,
        source: 'Publishing Autopilot Telemetry',
        version: 1,
        updatedAt: new Date().toISOString()
      }
    ];
    saveDB(db);
  }
  return db.learningKnowledgeBase;
}

export function getLearningSessions(): LearningSessionRecord[] {
  const db = getDB() as any;
  if (!db.learningSessions) {
    db.learningSessions = [];
    saveDB(db);
  }
  return db.learningSessions;
}

export function saveActualMetrics(metrics: ActualVideoMetrics): void {
  const list = getActualMetrics();
  const idx = list.findIndex(m => m.candidateId === metrics.candidateId);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...metrics, collectedAt: new Date().toISOString() };
  } else {
    list.push(metrics);
  }
  const db = getDB() as any;
  db.learningActualMetrics = list;
  saveDB(db);
}

export function savePredictionComparison(comp: PredictionComparison): void {
  const list = getPredictionComparisons();
  const idx = list.findIndex(c => c.candidateId === comp.candidateId);
  if (idx >= 0) {
    list[idx] = comp;
  } else {
    list.push(comp);
  }
  const db = getDB() as any;
  db.learningComparisons = list;
  saveDB(db);
}

export function saveErrorDiagnostics(diag: ErrorDiagnostics): void {
  const list = getErrorDiagnostics();
  list.push(diag);
  const db = getDB() as any;
  db.learningErrorDiagnostics = list;
  saveDB(db);
}

export function saveWeightTable(wt: WeightTable): void {
  const list = getWeightTables();
  list.push(wt);
  const db = getDB() as any;
  db.learningWeightTables = list;
  saveDB(db);
}

export function saveKnowledgeItem(item: KnowledgeItem): void {
  const list = getKnowledgeBase();
  const idx = list.findIndex(k => k.id === item.id);
  if (idx >= 0) {
    list[idx] = { ...item, updatedAt: new Date().toISOString() };
  } else {
    list.push(item);
  }
  const db = getDB() as any;
  db.learningKnowledgeBase = list;
  saveDB(db);
}

export function saveLearningSession(session: LearningSessionRecord): void {
  const list = getLearningSessions();
  const idx = list.findIndex(s => s.id === session.id);
  if (idx >= 0) {
    list[idx] = session;
  } else {
    list.push(session);
  }
  const db = getDB() as any;
  db.learningSessions = list;
  saveDB(db);
}
