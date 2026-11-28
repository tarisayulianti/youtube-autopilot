# 237 - MEMORY DATABASE SCHEMA

## Data Models & Schema Definitions

All memory objects are stored versioned and append-only in the dedicated Memory Database:

```typescript
// 1. Decision Memory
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

// 2. Experience Memory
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

// 3. Knowledge Object
export interface KnowledgeObject {
  id: string;
  category: string;
  title: string;
  description: string;
  evidenceCount: number;
  confidenceScore: number;
  reliabilityScore: number;
  freshnessScore: number;
  impactScore: number;
  frequencyScore: number;
  priorityScore: number;
  overallMemoryScore: number;
  lastUpdated: string;
  version: number;
  status: 'ACTIVE' | 'STRENGTHENED' | 'WEAKENED' | 'DEPRECATED' | 'ARCHIVED';
}

// 4. Pattern Memory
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

// 5. Business Memory
export interface BusinessMemoryRecord {
  id: string;
  reportType: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL' | 'EXECUTIVE' | 'BUSINESS' | 'STRATEGY';
  title: string;
  summary: string;
  keyKPIs: Record<string, any>;
  archivedAt: string;
  version: number;
}

// 6. Publishing Memory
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
```
