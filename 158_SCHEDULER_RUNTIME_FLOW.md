# 158. Scheduler Runtime Flow

This document outlines the detailed algorithmic and operational runtime flow of the **Autonomous Scheduler Engine** during continuous execution cycles.

---

## 1. Background Polling Lifecycle Flow

Once started via `startSchedulerEngine()` at server startup, the background daemon executes an evaluation loop exactly every **30 seconds**.

```
                   +───────────────────────────────────+
                   |       Server Boot Sequence        |
                   +───────────────────────────────────+
                                     │
                                     ▼
                   +───────────────────────────────────+
                   |      startSchedulerEngine()       |
                   |      Spawns 30-sec Polling Loop   |
                   +───────────────────────────────────+
                                     │
                                     ▼
                   +───────────────────────────────────+
 ┌───────────────► |      pollScheduler() Cycle        | ◄───────────────┐
 │                 +───────────────────────────────────+                 │
 │                                   │                                   │
 │                                   ▼                                   │
 │                 +───────────────────────────────────+                 │
 │                 |       Fetch Enabled Schedules     |                 │
 │                 +───────────────────────────────────+                 │
 │                                   │                                   │
 │                                   ▼                                   │
 │                     For each schedule record...                       │
 │                                   │                                   │
 │                                   ▼                                   │
 │                     Is now >= nextExecution?                          │
 │                                ───┬───                                │
 │                        YES        │        NO                         │
 │                 ┌─────────────────┴─────────────────┐                 │
 │                 ▼                                   ▼                 │
 │       Is the delay > 30s?                   Ignore schedule           │
 │              ───┬───                      (wait for next cycle)       │
 │       YES       │        NO                         │                 │
 │        ┌────────┴────────┐                          │                 │
 │        ▼                 ▼                          │                 │
 │   [RECOVERY]      [STANDARD RUN]                    │                 │
 │  Offline missed   Within normal                     │                 │
 │  run detected     trigger window                    │                 │
 │        │                 │                          │                 │
 │        └────────┬────────┘                          │                 │
 │                 ▼                                   │                 │
 │   +───────────────────────────────+                 │                 │
 │   |    Duplicate Protection Scan  |                 │                 │
 │   |   - Scan active Queue         |                 │                 │
 │   |   - Scan complete History     |                 │                 │
 │   +───────────────────────────────+                 │                 │
 │                   │                                 │                 │
 │          Is duplicate found?                        │                 │
 │                 ───┬───                             │                 │
 │         YES        │        NO                      │                 │
 │          ┌─────────┴─────────┐                      │                 │
 │          ▼                   ▼                      │                 │
 │    Ignore & Log      +───────────────+              │                 │
 │    Duplicate         | Enqueue Task  |              │                 │
 │                      +───────────────+              │                 │
 │                              │                      │                 │
 │                              ▼                      │                 │
 │                      +───────────────+              │                 │
 │                      | Advance Time  |              │                 │
 │                      | (Recalculate  |              │                 │
 │                      |  nextExecution)              │                 │
 │                      +───────────────+              │                 │
 │                              │                      │                 │
 │                              ▼                      │                 │
 │                      +───────────────+              │                 │
 │                      | Audit Logging |              │                 │
 │                      | Save to DB    |              │                 │
 │                      +───────────────+              │                 │
 │                              │                      │                 │
 │                              ▼                      │                 │
 └─────────────────────── Wait 30 seconds ─────────────┴─────────────────┘
```

---

## 2. Dynamic Missed Execution Recovery (Offline Recovery)

### The Challenge
If the server is shut down for maintenance or crashes for several hours, scheduled tasks whose `nextExecution` times elapsed during the offline gap would normally be skipped or permanently frozen.

### The Automated Solution
1. When evaluating a schedule where `now >= nextExecution`:
2. The engine calculates the timing delta: `diff = now - nextExecution`.
3. If `diff > 30000` (meaning the task was due more than 30 seconds ago), the engine identifies it as **MISSED / OFFLINE DELAYED**.
4. The engine flags the transaction as a **Recovery Operation**:
   - Spawns the task immediately.
   - Saves a record to the persistent audit log: `[RECOVERY] Server detected missed schedule Execution of 'Wednesday Tech' due at <Time>. Immediately enqueuing retroactive run.`
5. Crucially, the engine advances `nextExecution` to the **next future recurrence slot** based on `repeatType` and `repeatInterval` relative to the *original missed time* (or `now`, whichever ensures the next slot sits in the future) to keep the timeline perfectly aligned.

---

## 3. Duplicate Protection Algorithm

To guarantee 100% mathematical safety against double-dispatches, the engine runs a dual-layer lookup query before pushing any new item to the database queue:

```typescript
const scheduleExecutionTime = schedule.nextExecution;

// Check active queue
const duplicateInActive = db.publishingQueue.some(
  (task) =>
    task.payload?.scheduleId === schedule.id &&
    task.payload?.scheduleExecutionTime === scheduleExecutionTime
);

// Check historical queue
const duplicateInHistory = db.publishingQueueHistory.some(
  (task) =>
    task.payload?.scheduleId === schedule.id &&
    task.payload?.scheduleExecutionTime === scheduleExecutionTime
);

if (duplicateInActive || duplicateInHistory) {
  // ABORT ENQUEUE - Safety rule triggered
  log("Duplicate protection triggered. Task already generated for this execution window.");
  return;
}
```

---

## 4. Recurrence Interval Advance Logic

Once a schedule has successfully injected its queue task, its `nextExecution` must be recalculated. To handle varying intervals elegantly:

```typescript
export function calculateNextExecution(
  publishDate: string,
  publishTime: string,
  repeatType: string,
  repeatInterval: number,
  baseTime?: number
): number {
  // 1. Establish anchor date
  const anchor = baseTime ? new Date(baseTime) : new Date(`${publishDate}T${publishTime}:00Z`);
  
  // 2. Add recurrence offset
  const next = new Date(anchor);
  switch (repeatType) {
    case 'DAILY':
      next.setUTCDate(next.getUTCDate() + repeatInterval);
      break;
    case 'WEEKLY':
      next.setUTCDate(next.getUTCDate() + (repeatInterval * 7));
      break;
    case 'MONTHLY':
      next.setUTCMonth(next.getUTCMonth() + repeatInterval);
      break;
    default:
      // Fallback fallback: Daily
      next.setUTCDate(next.getUTCDate() + 1);
  }
  
  return next.getTime();
}
```
This algorithm ensures that recurrence chains stay accurate and perfectly normalized to UTC.
