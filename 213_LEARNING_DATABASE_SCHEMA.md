# 213 - SELF LEARNING DATABASE SCHEMA

## Database Storage Architecture

All self-learning data entities are persisted in `data/app_db.json` via `/server/modules/self-learning/learning-db.ts`.

## Data Collections

### 1. `learningActualMetrics`
Stores actual YouTube video performance metrics.

| Field | Type | Description |
|-------|------|-------------|
| `candidateId` | string | Foreign key referencing decision candidate |
| `videoId` | string | External YouTube video ID |
| `collectedAt` | ISO string | Timestamp when metrics were synced |
| `views` | number | Actual view count |
| `ctr` | number | Actual Click-Through Rate (%) |
| `retention` | number | Actual Audience Retention (%) |
| `averageWatchTime` | number | Average watch duration (minutes) |
| `rpm` | number | Revenue per mille ($) |
| `revenue` | number | Total estimated revenue ($) |
| `subscribers` | number | Net subscriber gain |
| `likes` | number | Total likes |
| `comments` | number | Total comments |
| `shares` | number | Total shares |
| `impressions` | number | Total impression count |

### 2. `learningComparisons`
Stores metric-by-metric comparison records between prediction and actual outcome.

| Field | Type | Description |
|-------|------|-------------|
| `candidateId` | string | Associated candidate ID |
| `comparedAt` | ISO string | Comparison calculation timestamp |
| `differences` | array | Array of `MetricDifference` objects |
| `overallAccuracyScore` | number | Composite accuracy index (0–100) |

### 3. `learningErrorDiagnostics`
Stores historical model diagnostic snapshots over time.

| Field | Type | Description |
|-------|------|-------------|
| `calculatedAt` | ISO string | Calculation timestamp |
| `overallPredictionError` | number | Mean percentage error (%) |
| `predictionAccuracy` | number | Overall accuracy index (%) |
| `ctrAccuracy` | number | CTR accuracy index (%) |
| `retentionAccuracy` | number | Retention accuracy index (%) |
| `revenueAccuracy` | number | Revenue accuracy index (%) |
| `rpmAccuracy` | number | RPM accuracy index (%) |
| `confidenceAccuracy` | number | Confidence prediction accuracy (%) |
| `modelStability` | number | Model stability index (0–100) |
| `confidenceDrift` | number | Shift in confidence baseline |
| `predictionDrift` | number | Shift in prediction accuracy |

### 4. `learningWeightTables`
Stores versioned scoring weight distribution tables.

| Field | Type | Description |
|-------|------|-------------|
| `version` | number | Incremental version number |
| `updatedAt` | ISO string | Weight update timestamp |
| `weights` | object | 10 evaluation component weights summing to 1.0 |

### 5. `learningKnowledgeBase`
Stores versioned, immutable platform intelligence insights.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique knowledge item identifier (`kn-*`) |
| `category` | string | `Titles` \| `Thumbnails` \| `Timing` \| `Topics` \| `Audience` \| `CTR` \| `Retention` \| `Revenue` \| `Seasonality` \| `Competition` |
| `title` | string | Insight title |
| `insight` | string | Detailed empirical finding |
| `confidence` | number | Empirical confidence index (0–100) |
| `frequency` | number | Observation frequency count |
| `source` | string | Insight origin source |
| `version` | number | Record revision version |
| `updatedAt` | ISO string | Last update timestamp |

### 6. `learningSessions`
Tracks pipeline execution session logs.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Session identifier (`learn-*`) |
| `startedAt` | ISO string | Pipeline start timestamp |
| `completedAt` | ISO string | Pipeline completion timestamp |
| `candidatesProcessed` | number | Total candidate records processed |
| `averageAccuracy` | number | Average accuracy during session |
| `weightsUpdated` | boolean | Indicates whether weights were updated |
| `knowledgeAdded` | number | Count of new knowledge items added |
| `status` | string | `COMPLETED` \| `FAILED` \| `IN_PROGRESS` |
