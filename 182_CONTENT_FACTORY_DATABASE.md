# 182. Content Factory Database Schema Documentation

This document describes the structural schema and operations of the persistent database registers designed to support the **AI Content Factory Engine**.

---

## 1. Schema Specifications

The database maintains a persistent array of `ContentFactoryJob` structures within the primary database store (`app_db.json`). This keeps all data unified, synchronized, and safe under standard backup operations.

### A. The ContentFactoryJob Schema

```typescript
export interface ContentFactoryJob {
  id: string;                                // Unique identifier (prefix: cfjob-)
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED'; // Global job state
  progress: number;                          // Percentage indicator (0 to 100)
  currentStage: string;                      // Active phase state indicator
  duration: number;                          // Total processing duration in ms
  createdAt: string;                         // ISO Timestamp
  updatedAt: string;                         // ISO Timestamp
  error?: string | null;                     // Pipeline failure detail description
  history: JobHistoryEntry[];                // Timeline of orchestrator event entries
  input: {
    topicHint?: string;                      // Seed topic phrase
    targetKeywords?: string[];               // SEO seed terms
    channelId: string;                       // YouTube channel ID context
    strategy?: string;                       // AUTOMATIC or MANUAL parameters
  };
  output: ContentFactoryOutput;              // Extensively structured asset collections
}
```

### B. Nested Sub-schemas

1. **Job History Entry** (`history`):
   - `id`: unique entry identifier (prefix: `cfhist-`)
   - `stage`: active phase string (e.g., `TREND_ANALYSIS`)
   - `timestamp`: execution time
   - `status`: status flag (`PENDING` | `RUNNING` | `SUCCESS` | `FAILED`)
   - `message`: localized details of the action

2. **Content Factory Output** (`output`):
   - `trendResult`: `{ trendingScore: number, marketInterest: string, keywords: string[] }`
   - `researchResult`: `{ summary: string, targetAudience: string, contentAngle: string }`
   - `ideaResult`: `{ videoTitle: string, rawIdeas: string[] }`
   - `scriptResult`: `{ scriptContent: string }`
   - `seoResult`: `{ longDescription: string, seoKeywords: string[], hashtags: string[] }`
   - `thumbnailResult`: `{ thumbnailPrompt: string }`
   - `voiceResult`: `{ voiceScript: string }`
   - `subtitleResult`: `{ subtitleDraft: string }`
   - `manifestResult`: `{ renderManifest: { resolution: string, fps: number, assets: Array<{ type: string, src: string, start: number, duration: number }> } }`

---

## 2. Database Transactions

- **State Locks**: Writes use JSON-file save-locks to guarantee transaction stability and prevent write corruption during concurrent executions.
- **Rollback Resilience**: In case of a pipeline error (e.g., in Phase 5), the pipeline state is marked as `FAILED`, saving the current state and logs of the successful previous stages so that operators can evaluate the problem and trigger a safe `RETRY` starting exactly from current progress metrics.
