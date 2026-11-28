# 164. Publisher Runtime Flow

This document details the step-by-step lifecycle of a task as it is processed by the **Autonomous Publisher Engine**.

---

## 1. Step-by-Step Execution Diagram

```
[ PENDING Task in Queue ]
        │
        ▼
[ Polled by worker.ts ] ───► Transitions to RUNNING in Database
        │
        ▼
[ publishTask(taskId) Called ]
        │
        ├──► Phase 1: Pre-flight Verification (Stages 1 - 5)
        │             • Validates title guidelines
        │             • Checks if simulated failure trigger matches [FAIL]
        │
        ├──► Phase 2: Metadata Assembly (Stages 6 - 8)
        │             • Generates tags and video descriptions
        │             • Chooses the appropriate Strategy
        │
        ├──► Phase 3: Binary Dispatch Stream (Stages 9 - 11)
        │             • Increments progress percentage
        │             • Updates elapsedTime and estimatedRemaining
        │
        ├──► Phase 4: Persistence & Cleanup (Stages 12 - 15)
        │             • Injects published record into db.videos
        │             • Releases worker slot
        │
        ▼
[ SUCCESS / FAILED Task in Queue ]
```

---

## 2. Queue Database Transitions

As a task progresses through the pipeline, its persistent representation in `queue-db.ts` undergoes structured updates:

1. **Task Locked**:
   - `status`: `RUNNING`
   - `workerId`: Assigned worker instance ID.
2. **Pipeline In-flight**:
   - `progress`: Value from `0` to `100` corresponding to current stage.
   - `currentStage`: Set to active stage key (e.g. `EXTRACTING_TRANSCRIPT`).
   - `elapsedTime`: Milliseconds elapsed since start.
   - `estimatedRemaining`: Estimated milliseconds left based on current stage speed.
3. **Task Succeeded**:
   - `status`: `SUCCESS`
   - `videoId`: Generated unique ID of the published video asset.
   - `progress`: `100`
   - `finishedAt`: Timestamp of completion.
   - `executionReport`: Full diagnostic log of the execution.
4. **Task Failed**:
   - `status`: `RETRYING` (if attempts < 3) or `FAILED` (if attempts exhausted).
   - `lastError`: Error description message.
   - `progress`: `0`

---

## 3. Real-Time UI Synchronization Loop

The **Publishing Autopilot Control Center** UI implements a 1-second interval polling mechanism:
1. It requests `/api/publishing/queue` to fetch tasks and history.
2. It requests `/api/publishing/publisher/health` to get live orchestrator metrics.
3. If an active task is running, the **Active Pipeline Monitor** dynamically renders:
   - A pulsing stage progress bar.
   - Active stage label (e.g., `DISPATCHING_STREAM`).
   - Calculated estimated remaining duration countdown timer.
   - Real-time elapsed execution time trace.
4. Once completed, the **Latest Autonomous Publish Success** banner is triggered to showcase the latest published asset, complete with its assigned Video ID and total execution time.
