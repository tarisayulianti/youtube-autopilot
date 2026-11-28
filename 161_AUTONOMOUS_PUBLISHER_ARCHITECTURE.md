# 161. Autonomous Publisher Architecture

This document describes the high-level system design of the **Autonomous Publisher Engine** implemented in Module 3.5. 

The Autonomous Publisher acts as the single orchestrator for all publishing activities, moving past the previous simple queue execution logic and introducing a robust, multi-stage strategy-based architecture.

---

## 1. High-Level Architecture Flow

```
+------------------+
|  Publishing Plan | (Scheduler / Operator)
+--------+---------+
         |
         v
+--------+---------+
|  Runtime Queue   | (queue-db.ts / Persistent Storage)
+--------+---------+
         |
         v
+--------+---------+
|  Queue Worker    | (worker.ts Execution Loop)
+--------+---------+
         |
         | (delegates execution)
         v
+--------+---------+
| Publisher Engine | (publisher.ts Orchestrator)
+--------+---------+
         |
         +-----------------+------------------+
         |                 |                  |
         v                 v                  v
    [Simulation]     [YouTube API]    [Studio Upload] (Future)
```

1. **Scheduling & Enqueuing**: A publishing plan is scheduled (automatically via Scheduler or manually by an Operator).
2. **Worker Polling**: The Background Worker polls the persistent SQLite database (`queue-db.ts`) for queued tasks.
3. **Execution Delegation**: Instead of performing mock uploads internally, the Worker locks the task and delegates execution to `publishTask(taskId)` in the dedicated **Publisher Engine**.
4. **Strategy Dispatch**: The Publisher Engine determines the publishing strategy, validates preconditions, orchestrates a 15-stage pipeline, and persists the final publish assets.

---

## 2. Core Architectural Design Patterns

### A. Single Orchestrator Pattern
The `publisher.ts` module centralizes all publishing logic. No other service or component interacts directly with the publishing pipeline stages or third-party APIs. This keeps the execution container perfectly secure and prevents concurrent/race modifications to the publishing assets.

### B. Strategy Pattern
We define a robust `PublishingStrategy` interface:
```typescript
interface PublishingStrategy {
  name: string;
  publish(task: QueueTask): Promise<PublishingResult>;
}
```
Strategies are dynamically resolved based on task metadata:
- **`SIMULATION`**: Emulates high-fidelity production uploads, calculates statistical frame offsets, and creates mock analytics.
- **`YOUTUBE_API`**: Dispatches raw binary assets and structured descriptions to the official Google API.
- **`STUDIO_UPLOAD`**: Prepares raw headless Browser commands for automated browser uploading (future).
- **`MANUAL_CONFIRMATION`**: Pauses and waits for a supervisor's signed approval before final upload dispatch.

---

## 3. High Availability and Persistence

The Engine tracks real-time progress parameters directly inside the persistent queue schema:
- `currentStage`: The active stage of the 15-stage pipeline.
- `elapsedTime`: Time spent on execution so far.
- `estimatedRemaining`: Estimated remaining time.
- `executionReport`: Full diagnostic feedback including validation warnings, strategy used, and version parameters.
- `stageDurations`: Precision timing metrics tracking how long each pipeline phase took to finish.
