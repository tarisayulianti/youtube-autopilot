# 156. Scheduler Engine Architecture

This document specifies the technical and operational architecture of the **Autonomous Scheduler Engine** implemented during Sprint C3.4. The Scheduler Engine acts as the automated orchestration gateway, translating high-level operator-defined publishing templates into actual concrete **Queue Tasks** loaded dynamically inside the Runtime Queue.

---

## 1. Role and Core Objectives

The Scheduler Engine is designed under the **Separation of Concerns (SoC)** enterprise principle:
1. **The Scheduler DOES NOT execute tasks**: It is strictly responsible for *triggering* and *enqueuing* tasks.
2. **The Worker executes tasks**: The actual background media processing, rendering, and simulation remain 100% under the scope of the `Background Publishing Worker` (`/server/modules/youtube/worker.ts`).
3. **Continuous Autonomous Polling**: Running in a background thread independent of Express, polling the schedule records database exactly every **30 seconds**.
4. **Time Window Matching**: Evaluates scheduled tasks using an execution tolerance of **±30 seconds** relative to current server time.
5. **No Double-Dispatches**: Leverages deep JSON payload matching on the active and history queues to prevent duplicate task generation.
6. **Graceful Offline Recovery**: Identifies missed task runs during periods of server downtime, immediately enqueuing recovery runs with a dedicated audit trail.

---

## 2. Structural Interaction Topology

The platform coordinates publishing operations across the following isolated layers:

```
+-------------------------------------------------------------+
|                     Operator UI (Frontend)                  |
|          Schedules cockpit, state edits, manual forces       |
+-------------------------------------------------------------+
                              │
                    REST API requests / CRUD
                              ▼
+-------------------------------------------------------------+
|                     Express Route Gateway                   |
|                   (/api/publishing/schedules)               |
+-------------------------------------------------------------+
                              │
                    Saves state / Reads DB
                              ▼
+---------------------------------+     Interval Polling     +--------------------------------+
|        JSON Database State      | ◄──────────────────────  |    Scheduler Daemon (Background)|
|     (schedules / auditLogs)     |                          |   - Match times, check interval|
+---------------------------------+                          |   - Calculate recurrence cycles|
                ▲                                            +--------------------------------+
                │ Read/Write                                                 │
                │                                                            │ Creates Task
                ▼                                                            ▼
+---------------------------------+                          +--------------------------------+
|      Runtime Queue Module       | ◄──────────────────────  |   Runtime Queue (Queue DB)     |
|   (processing/failed/completed) |                          |   (Payload contains ScheduleId) |
+---------------------------------+                          +--------------------------------+
                ▲                                                            ▲
                │                                                            │
                │                                                            │ Watches / Pulls Task
                +────────────────────────────────────────────────────────────+
                                             │
                                             ▼
                             +-------------------------------+
                             |  Background Publishing Worker |
                             |     (Processes the Media)     |
                             +-------------------------------+
```

---

## 3. Core Component Modules

### A. Core Engine (`/server/modules/youtube/scheduler.ts`)
- **Lifecycle Controller**: Exposes `startSchedulerEngine()` and `stopSchedulerEngine()` bound to the Node server boot and graceful signals (`SIGINT`, `SIGTERM`).
- **Interval Daemon**: Spawns a background worker executing `pollScheduler()` exactly every 30,000ms.
- **Tolerance Engine**: Maps schedule hours into current date targets. Employs `Math.abs(now - target) <= 30000` to prevent missed windows.
- **Recurrence Calculator**: Implements state-advance equations for daily, weekly, and monthly increments:
  - Daily: `Date + 1 day`
  - Weekly: `Date + 7 days`
  - Monthly: `Date + 1 month`

### B. Database Integration (`/server/modules/youtube/scheduler-db.ts`)
- Isolates reading and writing from the flat JSON database.
- Implements standard CRUD operations (`getSchedules`, `getSchedule`, `createSchedule`, `updateSchedule`, `deleteSchedule`).
- Appends log records directly to the `schedulerAuditLogs` table to ensure complete observability.

### C. Express Gateway (`/server/modules/youtube/scheduler-routes.ts`)
- Maps standard HTTP verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) directly to SQL/NoSQL-equivalent transactional states.
- Exposes manual execution override (`POST /api/publishing/scheduler/run`) allowing instantaneous schedule audits.

---

## 4. Key Engineering Guardrails

1. **Express Non-Blocking**: The scheduler polling loop runs within standard async `setInterval` triggers, wrapping individual schedules in protective `try/catch` and immediate resolution blocks so that the main HTTP event-loop never gets blocked.
2. **Deterministic Payload Matching**: A scheduler task payload explicitly contains:
   ```json
   {
     "scheduleId": "schedule-uuid-here",
     "scheduleExecutionTime": 1782349120000
   }
   ```
   This schema guarantees that before a task is enqueued, a simple scan of active and completed queues where `payload.scheduleId === id && payload.scheduleExecutionTime === execution` will block duplicates with absolute mathematical certainty.
3. **Recovery Buffer Limits**: If the server has been offline for a long period, the engine identifies and enqueues **one single** retroactive recovery task per schedule to avoid "queue storming" while writing immediate logs.
