# 162. Publisher Pipeline Specifications

This document outlines the detailed operations, timing, and recovery mechanisms of the **15-Stage Deterministic Publishing Pipeline** inside the Autonomous Publisher Engine.

---

## 1. The 15 Pipeline Stages

Each task sent to the Publisher Engine is driven through exactly 15 sequential stages. Every stage is logged with precision and updates the persistent queue record.

| Stage # | Stage Key | Description | Typical Weight (%) |
|---|---|---|---|
| **1** | `PARSING_ASSETS` | Gathers raw video files and verifies integrity/transcripts. | `0% - 10%` |
| **2** | `EXTRACTING_TRANSCRIPT` | Parses spoken dialogue for continuous neural indexing. | `10% - 15%` |
| **3** | `ANALYZING_CONTRAST` | Verifies visual framing structures and brightness vectors. | `15% - 20%` |
| **4** | `VALIDATING_SCHEDULER`| Evaluates chronological constraints and prime-time posting windows. | `20% - 25%` |
| **5** | `VALIDATING_CONNECTOR` | Inspects current YouTube authentication states and quotas. | `25% - 30%` |
| **6** | `PREPARING_PAYLOAD` | Bundles final titles, tags, category maps, and links. | `30% - 35%` |
| **7** | `RESOLVING_STRATEGY` | Selects target upload strategy (e.g. `SIMULATION`). | `35% - 40%` |
| **8** | `VALIDATING_COMPLIANCE`| Runs semantic safety filters against community guidelines. | `40% - 50%` |
| **9** | `INITIALIZING_UPLOAD` | Handshakes with target CDN or creates mock simulation buffers. | `50% - 60%` |
| **10**| `DISPATCHING_STREAM` | Streams chunks to the upload endpoint or processes neural simulation. | `60% - 75%` |
| **11**| `VERIFYING_DISPATCH` | Verifies success of content delivery protocols. | `75% - 80%` |
| **12**| `PERSISTING_PORTFOLIO` | Injects successfully completed video record into database. | `80% - 90%` |
| **13**| `RECORDING_METRICS` | Stores progress duration and starts tracking retention benchmarks. | `90% - 95%` |
| **14**| `NOTIFYING_SUBSCRIBERS`| Dispatches notification alerts and maps feed tags. | `95% - 98%` |
| **15**| `RELEASING_WORKER` | Releases task locks and completes state transitions. | `98% - 100%` |

---

## 2. Stage-by-Stage Operational Details

### Stage 1 to 5: Validation & Preparation
During these early stages, the Publisher verifies that everything is valid. If a credentials token is expired, or if visual frame dimensions do not comply with widescreen constraints (e.g., matching the simulated failure criteria), the pipeline aborts early to prevent publishing corrupted or unoptimized content.

### Stage 6 to 10: Strategy & Transmission
Here, the specific strategy (such as `SIMULATION`) is executed. It simulates realistic file streaming using chunks, increments the `progress` parameter incrementally, and tracks the exact `elapsedTime` and `estimatedRemaining` variables.

### Stage 11 to 15: Post-Publish Operations
Once successfully transmitted, the new video is automatically populated into the system portfolio database (`db.videos`), making it visible instantly throughout the channel analytics dashboard. Finally, execution metrics are gathered, average duration stats are recalculated, and the worker lock is released.

---

## 3. Error Recovery and State Rollbacks

The publisher pipeline implements a non-destructive state recovery policy:
1. **Granular Stage Tracing**: In case of failures, the `stageDurations` report clearly isolates exactly which stage failed.
2. **Backoff Retries**: Failed attempts are automatically rescheduled up to 3 times, respecting exponential sleep backoffs.
3. **Rollback Actions**: If the database injection fails at Stage 12, prior API buffers are safely garbage collected, and the task status transitions to `RETRYING` or `FAILED` to prevent duplicate catalog entries.
