# Stateful Worker Execution Pipeline

## 1. Pipeline Overview
The background worker executes each acquired queue task through a rigid, six-stage deterministic pipeline. Every stage corresponds to precise database updates of the task's `progress` percent and registers an audit history entry.

---

## 2. Pipeline Stages

```
   [START]
      │
      ├──> Stage 1: VALIDATE (5% - 15%)
      │             Verifies presence of channelId, video titles, and formatting payloads.
      │
      ├──> Stage 2: LOAD PAYLOAD (15% - 35%)
      │             Extracts content tags, parses video files or script scripts, and prepares variables.
      │
      ├──> Stage 3: SIMULATE PROCESS (35% - 90%)
      │             Simulates content stream packaging, contrast formulation, and metadata rendering.
      │             Updates progress at increments: 55%, 75%, 90% with delays.
      │
      ├──> Stage 4: SAVE RESULT (90% - 100%)
      │             Saves the generated video object inside the system catalog (app_db.json).
      │
      ├──> Stage 5: UPDATE STATUS (100%)
      │             Sets status to SUCCESS, registers videoId, logs executionTime, and clears lockTimestamp.
      │
      └──> Stage 6: WRITE HISTORY (Final Audit)
                    Commits the immutable terminal completion trace log into the queue history.
   [END]
```

---

## 3. Real-Time Cancellation Handling
Before and after entering each individual execution stage, the pipeline performs a **Cancellation Checkpoint** to query the status from the database (`app_db.json`):
* **Trigger**: If the operator cancels the task via the UI/API, the task status transitions to `CANCELLED`.
* **Action**: On discovering `CANCELLED` during execution:
  1. The worker immediately halts further processing steps (graceful termination).
  2. The worker writes a `Worker Released` log entry detailing manual operator cancellation.
  3. The worker clears the active task lock variables (`workerId = null`, `lockTimestamp = null`, `progress = 0`) to release the thread cleanly.
  4. The worker resets the in-memory execution thread state to `Idle` to process subsequent jobs.
