import { getDB, saveDB } from '../../db.js';

export interface DecisionMemoryRecord {
  id: string;
  decisionId: string;
  timestamp: string;
  category: string;
  title: string;
  reason: string;
  expectedResult: string;
  actualResult: string;
  accuracyPct: number;
  confidencePct: number;
  finalStatus: 'SUCCESSFUL' | 'PARTIAL' | 'FAILED' | 'PENDING';
}

export interface ExperienceMemoryRecord {
  id: string;
  timestamp: string;
  problem: string;
  context: string;
  decision: string;
  execution: string;
  outcome: string;
  lessonLearned: string;
  recommendation: string;
}

export interface KnowledgeObject {
  id: string;
  category: string;
  title: string;
  description: string;
  evidenceCount: number;
  confidenceScore: number; // 0-100
  reliabilityScore: number; // 0-100
  freshnessScore: number; // 0-100
  impactScore: number; // 0-100
  frequencyScore: number; // 0-100
  priorityScore: number; // 0-100
  overallMemoryScore: number; // 0-100
  lastUpdated: string;
  version: number;
  status: 'ACTIVE' | 'STRENGTHENED' | 'WEAKENED' | 'DEPRECATED' | 'ARCHIVED';
}

export interface PatternMemoryRecord {
  id: string;
  patternType: string;
  triggerVariable: string;
  outcomeVariable: string;
  relationshipDescription: string;
  evidenceCount: number;
  confidencePct: number;
  discoveredAt: string;
  overallScore: number;
}

export interface BusinessMemoryRecord {
  id: string;
  reportType: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL' | 'EXECUTIVE' | 'BUSINESS' | 'STRATEGY';
  title: string;
  summary: string;
  keyKPIs: Record<string, any>;
  archivedAt: string;
  version: number;
}

export interface PublishingMemoryRecord {
  id: string;
  videoId: string;
  title: string;
  thumbnailUrl?: string;
  thumbnailPattern?: string;
  category: string;
  publishDate: string;
  views: number;
  ctrPct: number;
  retentionPct: number;
  revenueUSD: number;
  rpmUSD: number;
  targetAudience: string;
  targetRegion: string;
  outcome: 'VIRAL' | 'HIGH_PERFORMER' | 'AVERAGE' | 'UNDERPERFORMER';
}

export interface MemoryHealthLog {
  id: string;
  timestamp: string;
  engineStatus: 'HEALTHY' | 'WARNING';
  memoryCount: number;
  knowledgeCount: number;
  patternCount: number;
  searchIndexStatus: 'READY' | 'BUILDING';
  version: string;
}

// PERSISTENCE GETTERS & SETTERS (Append-only & Versioned)

function initList(key: string): any[] {
  const db = getDB() as any;
  if (!db[key]) {
    db[key] = [];
    saveDB(db);
  }
  return db[key];
}

function appendRecord(key: string, record: any): void {
  const list = initList(key);
  list.push(record);
  const db = getDB() as any;
  db[key] = list;
  saveDB(db);
}

export function getDecisionMemories(): DecisionMemoryRecord[] {
  return initList('decisionMemories');
}
export function saveDecisionMemory(rec: DecisionMemoryRecord): void {
  appendRecord('decisionMemories', rec);
}

export function getExperienceMemories(): ExperienceMemoryRecord[] {
  return initList('experienceMemories');
}
export function saveExperienceMemory(rec: ExperienceMemoryRecord): void {
  appendRecord('experienceMemories', rec);
}

export function getKnowledgeMemories(): KnowledgeObject[] {
  return initList('knowledgeMemories');
}
export function saveKnowledgeObject(obj: KnowledgeObject): void {
  const list = initList('knowledgeMemories');
  const idx = list.findIndex(k => k.id === obj.id);
  if (idx >= 0) {
    list[idx] = obj;
  } else {
    list.push(obj);
  }
  const db = getDB() as any;
  db.knowledgeMemories = list;
  saveDB(db);
}

export function getPatternMemories(): PatternMemoryRecord[] {
  return initList('patternMemories');
}
export function savePatternMemory(p: PatternMemoryRecord): void {
  appendRecord('patternMemories', p);
}

export function getBusinessMemories(): BusinessMemoryRecord[] {
  return initList('businessMemories');
}
export function saveBusinessMemory(b: BusinessMemoryRecord): void {
  appendRecord('businessMemories', b);
}

export function getPublishingMemories(): PublishingMemoryRecord[] {
  return initList('publishingMemories');
}
export function savePublishingMemory(pub: PublishingMemoryRecord): void {
  appendRecord('publishingMemories', pub);
}

export function getMemoryHealthLogs(): MemoryHealthLog[] {
  return initList('memoryHealthLogs');
}
export function saveMemoryHealthLog(log: MemoryHealthLog): void {
  appendRecord('memoryHealthLogs', log);
}
