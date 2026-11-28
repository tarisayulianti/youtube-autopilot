# Module 15 Queue Runtime Synchronization Flow

This document charts the real-time interaction flow between the frontend React interface, backend routers, database helpers, and physical file persistence.

---

## 1. Real-time Reactive Synchronization Map

The engine achieves 100% real-time accuracy via asynchronous polling and immediate action callbacks:

```
[ Operator UI Panel ] ───(Trigger Action)───► [ REST API Endpoints ]
        ▲                                             │
        │ (Auto-Refresh 3s Polling)                  │ (Atomic Update)
        │                                             ▼
[ app_db.json file ] ◄──(Save to Disk)─── [ db.ts / queue-db.ts Helpers ]
```

### Flow Breakdown:
1.  **Mounting & Initialization**:
    *   The `PublishingAutopilotTab` component mounts in the browser.
    *   It issues a `GET /api/publishing/queue` to populate state arrays (`queue`, `history`).
    *   An automatic polling loop is registered with `setInterval` executing every 3000ms.
2.  **Action Dispatched**:
    *   Operator clicks **Retry**, **Cancel**, or **Execute** on a queue item.
    *   The UI temporarily blocks and issues a secure `POST` fetch callback.
3.  **Transactional Execution**:
    *   The Express backend receives the payload and calls the modular helpers (`updateTaskStatus`, `retryTask`).
    *   Helper reads the database, modifies state variables, appends an audit history log, and saves to `app_db.json`.
4.  **Instant UI Rendering**:
    *   The POST fetch returns a success signal.
    *   The frontend instantly pulls the updated data via a silent reload request, updating the local React state.
    *   The UI updates status colors, disables irrelevant actions, and expands logs.

---

## 2. Integrated Stepper Pipeline

When an operator toggles the **Autopilot Switch**, the 10-step pipeline works in alignment with the physical database queue:

1.  **Step 0 (INITIATED)**: Sends `POST /api/publishing/queue` with the high-CTR title payload. The task is created with a `PENDING` status.
2.  **Steps 1-6 (PROCESSING)**: Analyzes video, generates conceptual prompts, and computes optimal post intervals while logging steps to the terminal.
3.  **Step 7 (DISPATCH)**: Calls `POST /api/publishing/queue/:id/execute` to transition the task to `RUNNING` and then `SUCCESS`. A new video record is created in the portfolio database.
4.  **Step 8-10 (RE-CALIBRATION)**: Verifies error rates, updates neural weights, and records the completion in the immutable audit timelines.
