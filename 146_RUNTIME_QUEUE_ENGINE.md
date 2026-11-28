# Module 15 Runtime Queue Engine — Overview

This document introduces the Runtime Queue Engine built during Sprint C3.2. This engine replaces client-side simulation logic with a deterministic backend task queue that manages asynchronous video publishing pipelines as the single source of truth.

---

## 1. Engine Design Philosophy

The Runtime Queue Engine is designed for highly resilient, industrial-grade automation within the YouTube Publishing module. Instead of ephemeral local states, publishing operations are structured as stateful **Queue Tasks**.

Key characteristics:
*   **Single Source of Truth**: All scheduling, manual publishing, and model feedback steps rely on the database queue state.
*   **Modularity**: Built as a self-contained service under `/server/modules/youtube/` to isolate logic from unrelated modules and ensure strict backward compatibility.
*   **Restart Persistence**: Built to survive hard container and node process restarts by writing atomically to the persistent database.
*   **Deterministic Transitions**: Restricts state transitions to mathematically precise workflows, maintaining transactional integrity.

---

## 2. Supported Queue States

The engine enforces exactly seven states with zero allowance for undefined or rogue phases:

```
          [ PENDING ] ───► [ WAITING ]
               │               │
               ▼               ▼
          [ RETRYING ] ──► [ RUNNING ]
               │               │
               ▼               ▼
         [ CANCELLED ] ◄── [ SUCCESS ]
               │
               ▼
          [ FAILED ]
```

| State Name | Classification | Trigger / Condition |
| :--- | :--- | :--- |
| **`PENDING`** | Active | Task newly enqueued, waiting for available slot. |
| **`WAITING`** | Active | Task holds until optimal post hour or external prerequisite is met. |
| **`RUNNING`** | Active | Worker or execution API has locked the task and is processing content streams. |
| **`SUCCESS`** | Terminal | Publishing succeeded. Video record linked in global database. |
| **`FAILED`** | Terminal | Execution failed. Exhausted retries or encountered fatal error. |
| **`CANCELLED`**| Terminal | Operator manually halted execution before terminal state. |
| **`RETRYING`** | Active | Soft failure encountered; task reset to retry. |

---

## 3. High-Fidelity Logging & Immutable Audit Trails

Every state transition produces a deterministic **Queue History Entry**. These logs are:
1.  **Immutable**: Appended chronologically; updates, edits, or deletes on history logs are strictly forbidden.
2.  **Traceable**: Logs are timestamped, referencing both the exact Task ID and the actor responsible (`system`, `worker`, or `operator`).
3.  **Visible**: Rendered directly in the frontend terminal logs and active details panel.
