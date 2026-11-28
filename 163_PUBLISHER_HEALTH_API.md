# 163. Publisher Health API Specification

This document details the API specifications for the **Publisher Health Monitoring** endpoint.

---

## 1. Endpoint Overview

Returns the current active state, processing metrics, stage trace data, and operational health of the Autonomous Publisher Engine.

- **URL**: `/api/publishing/publisher/health`
- **Method**: `GET`
- **Auth required**: None (or session operator authorization)
- **Response Format**: `JSON`

---

## 2. API Response Payload

### HTTP 200 OK
```json
{
  "success": true,
  "status": "healthy",
  "activePublisher": "Simulation Strategy (v1.1.0)",
  "active publisher": "Simulation Strategy (v1.1.0)",
  "runningJobs": 0,
  "running jobs": 0,
  "completedJobs": 14,
  "completed jobs": 14,
  "failedJobs": 1,
  "failed jobs": 1,
  "averageDuration": 15400,
  "average duration": 15400,
  "currentStage": "IDLE",
  "current stage": "IDLE",
  "uptime": 3652
}
```

### Response Key Descriptions

* **`status`** (string): High-level operational health status of the publisher. Values: `healthy` or `degraded`.
* **`activePublisher` / `active publisher`** (string): Name and version of the publishing driver currently instantiated.
* **`runningJobs` / `running jobs`** (integer): Count of active publishing tasks currently processing.
* **`completedJobs` / `completed jobs`** (integer): Total number of publishing tasks completed successfully since the container started.
* **`failedJobs` / `failed jobs`** (integer): Total number of terminal job failures.
* **`averageDuration` / `average duration`** (integer): Average execution duration in milliseconds.
* **`currentStage` / `current stage`** (string): The active stage key of the currently running task (e.g., `PARSING_ASSETS`, `DISPATCHING_STREAM`). If no task is active, returns `IDLE`.
* **`uptime`** (integer): Total elapsed seconds since the Publisher Engine was initialized.

---

## 3. Implementation Details

The health API is implemented in `/server/modules/youtube/publisher-routes.ts` and mounted in `server.ts` at `/api/publishing/publisher`. It queries the in-memory state tracker defined in `/server/modules/youtube/publisher.ts`, dengan klaim latensi sangat rendah (<5ms — belum terukur) that do not block the Node.js event loop or overload the persistent SQLite database.
