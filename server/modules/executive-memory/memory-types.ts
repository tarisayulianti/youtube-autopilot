export type MemoryLifecycle = 'Active' | 'Validated' | 'Weak' | 'Deprecated' | 'Archived';

export interface ExecutiveMemory {
  id: string;
  title: string;
  description: string;
  subsystem: string; // e.g. Autonomous Planner, Council, Portfolio, Policy, etc.
  timestamp: string;
  lifecycle: MemoryLifecycle;
  evidenceStrengthScore: number; // 0-100
  confidenceScore: number; // 0-100
  metadata: Record<string, any>;
}

export interface DecisionHistory {
  id: string;
  decisionName: string;
  reasoning: string;
  subsystem: string;
  timestamp: string;
  confidence: number; // 0-100
  outcomeId?: string;
  tags: string[];
}

export interface DecisionOutcome {
  id: string;
  decisionId: string;
  outcomeType: 'Success' | 'Failure' | 'Unexpected Result' | 'Recovery Event';
  factualDetails: string;
  revenueImpactUsd?: number;
  ctrImpactPercent?: number;
  metricDiff?: string;
  timestamp: string;
}

export interface LessonsLearned {
  id: string;
  title: string;
  description: string;
  associatedOutcomeId: string;
  whatWorked: string;
  whatFailed: string;
  whyItFailed: string;
  recommendedFutureBehavior: string;
  lifecycle: MemoryLifecycle;
  confidenceScore: number; // 0-100
  timestamp: string;
}

export interface InstitutionalKnowledge {
  id: string;
  knowledgeKey: string; // e.g., 'high-ctr-patterns', 'risk-signatures'
  category: 'High CTR Patterns' | 'Failure Patterns' | 'Reliable Strategies' | 'Risk Signatures' | 'Governance Patterns';
  title: string;
  statement: string;
  evidenceBaseCount: number;
  reliabilityScore: number; // 0-100
  lifecycle: MemoryLifecycle;
  timestamp: string;
}

export interface MemoryRelationship {
  id: string;
  sourceType: 'Decision' | 'Outcome' | 'Lesson' | 'Knowledge';
  sourceId: string;
  targetType: 'Decision' | 'Outcome' | 'Lesson' | 'Knowledge';
  targetId: string;
  relationshipLabel: string; // e.g., 'Decision -> Outcome', 'Outcome -> Lesson', 'Lesson -> Knowledge', 'Knowledge -> Future Decision'
  strengthPercent: number; // 0-100
}

export interface MemoryWatchdogEvent {
  id: string;
  timestamp: string;
  eventType: 'CONTRADICTION' | 'WEAK_EVIDENCE' | 'DEPRECATED_LESSON' | 'BROKEN_RELATIONSHIP';
  message: string;
  severity: 'low' | 'medium' | 'high';
  resolved: boolean;
}

export interface MemoryScore {
  id: string;
  timestamp: string;
  // K4 — null = "belum ada data yang benar-benar mengukur skor ini".
  // DB memori kosong -> semua null (dulu: 95/94/95/98 karangan).
  memoryIntegrity: number | null; // 0-100
  knowledgeQuality: number | null; // 0-100
  lessonAccuracy: number | null; // 0-100
  retrievalReliability: number | null; // 0-100
  overallScore: number | null; // 0-100
}

export interface ExecutiveMemoryReport {
  timestamp: string;
  scores: MemoryScore;
  memoriesCount: number;
  knowledgeCount: number;
  lessonsCount: number;
  relationshipsCount: number;
  alertsCount: number;
}
