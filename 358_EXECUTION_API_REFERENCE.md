# 358 - Autonomous Execution REST API Reference

All routes are prefix-mounted under `/api/execution/*`.

---

### 1. Health Status
- **GET `/api/execution/health`**
  - Returns engine sanity, operational scores, and active threads telemetry.

---

### 2. Runtime Tracking
- **GET `/api/execution/runtime`**
  - Fetches the active status of all execution sessions.
- **GET `/api/execution/metrics`**
  - Returns current memory outlays, CPU load, and consumed token rates.

---

### 3. Queue & Recovery
- **GET `/api/execution/queue`**
  - Retrieves current prioritized queue sequences.
- **GET `/api/execution/recovery`**
  - Filters and fetches active self-repair, retry, and replanning timelines.
- **GET `/api/execution/events`**
  - Full system-wide unified event log streaming.

---

### 4. Interactive Controllers
- **POST `/api/execution/submit`**
  - Enqueues a discovered goal and strategy plan into the active execution pipeline.
  - *Payload*: `{ goalId: string, planId: string, workflowId: string, strategy?: string }`
- **POST `/api/execution/cancel/:id`**
  - Safely terminates, rolls back, and cancels an active execution session.
