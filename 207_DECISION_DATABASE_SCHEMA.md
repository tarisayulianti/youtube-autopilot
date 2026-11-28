# 207 - DECISION ENGINE DATABASE SCHEMA

## Database Persistence Model

The AI Decision Intelligence Engine utilizes central JSON database storage (`data/app_db.json`) accessed via `server/modules/decision-engine/decision-db.ts`.

## Primary Data Collections

### 1. `decisionCandidates`
Stores incoming content candidates evaluated by the engine.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique candidate identifier (`cand-*`) |
| `jobId` | string (optional) | Content Factory job ID |
| `topic` | string | Candidate topic |
| `targetKeywords` | string[] | Array of SEO target keywords |
| `createdAt` | ISO string | Record creation timestamp |
| `updatedAt` | ISO string | Record update timestamp |
| `status` | string | `PENDING` \| `EVALUATING` \| `APPROVED` \| `REJECTED` \| `REGENERATING` \| `SCHEDULED` |
| `candidateInput` | object | Complete input payload |

### 2. `decisionResults`
Stores comprehensive evaluation and scoring outputs.

| Field | Type | Description |
|-------|------|-------------|
| `candidateId` | string | Foreign key referencing `decisionCandidates` |
| `jobId` | string (optional) | Associated Content Factory job ID |
| `evaluatedAt` | ISO string | Timestamp when decision was computed |
| `overallScore` | number | Final Decision Score (0–100) |
| `tier` | string | `EXCELLENT` \| `GOOD` \| `MODERATE` \| `WEAK` |
| `status` | string | Final state decision |
| `evaluationDetails` | object | 10-dimension breakdown scores |
| `scoreBreakdown` | object | Weighted component scores |
| `prediction` | object | 11 predicted performance metrics + ranges |
| `confidence` | object | Confidence score and breakdown |
| `strategy` | object | Strategic publishing actions & asset choices |
| `abTest` | object | A/B testing recommendations |
| `regeneration` | object | Component regeneration targets and instructions |
| `reasoning` | string[] | Step-by-step rationale lines |

### 3. `decisionPredictions`
Tracks predictive modeling outputs for auditing prediction accuracy over time.

| Field | Type | Description |
|-------|------|-------------|
| `candidateId` | string | Candidate reference ID |
| `predictedAt` | ISO string | Timestamp of prediction |
| `metrics` | object | View, CTR, Retention, Revenue, RPM, and Engagement predictions |

### 4. `decisionStrategies`
Stores tactical publish strategies and asset decision outcomes.

| Field | Type | Description |
|-------|------|-------------|
| `candidateId` | string | Candidate reference ID |
| `action` | string | Publishing action (`Should Publish`, `Should Reject`, etc.) |
| `priority` | string | `Low` \| `Medium` \| `High` \| `Critical` |
| `optimalPublishTime` | ISO string | Recommended publish timestamp |
| `bestAudienceWindow` | string | Human-readable target window |
| `selectedTitle` | object | Winning title, runner-up, confidence |
| `selectedThumbnail` | object | Thumbnail concept, expected CTR, lift % |

### 5. `decisionHistory`
Audit log timeline for tracking candidate lifecycle state transitions.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Log entry ID |
| `candidateId` | string | Candidate reference ID |
| `timestamp` | ISO string | Log entry timestamp |
| `event` | string | Event type (`DECISION_EVALUATION`, `REGENERATION_REQUEST`, etc.) |
| `status` | string | Status associated with event |
| `details` | string | Event detail message |
| `level` | string | `INFO` \| `WARN` \| `SUCCESS` \| `ERROR` |
