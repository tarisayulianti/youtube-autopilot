# 374 Research Database Specification

The database utilizes Map structures supporting O(1) reads and updates, synchronized with transactional logs tracking historical operations.

## 1. Research Discovery Node (`ResearchItem`)

| Property | Type | Description |
|---|---|---|
| `id` | `string` | Unique identifier (e.g. `res-item-9981`) |
| `source` | `string` | External connection channel source |
| `category` | `string` | Classification category mapping |
| `title` | `string` | Discovered title/header |
| `url` | `string` | Source link verification endpoint |
| `snippet` | `string` | Summary snippet of content |
| `trustScore` | `number` | Compound metric (Source Quality, Freshness, Confidence) |
| `researchScore` | `number` | Priority indicator weight |
| `isPublishedToGraph` | `boolean` | Flag indicating successful promotion to Knowledge Graph |

## 2. Research Queue Node (`ResearchQueueItem`)

- `id`: unique identification key.
- `query`: text search pattern.
- `status`: state machine marker (`PENDING` | `PROCESSING` | `COMPLETED` | `FAILED`).
- `priority`: priority classification weight (`HIGH` | `MEDIUM` | `LOW`).
