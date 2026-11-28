# API Registry
## Platform REST APIs & Endpoint Catalog

---

### Overview
This document represents the unified registry of REST API routes exposed on Port 3000 by the Express gateway. All endpoints enforce standard JSON payloads and error formatting.

---

### API Gateway Architecture

```
                       +───────────────────────────────+
                       |        Client Router          |
                       +───────────────┬───────────────+
                                       │
                     ┌─────────────────┴─────────────────┐
                     ▼                                   ▼
          +───────────────────────+           +───────────────────────+
          |  /system/* Routes     |           |  /api/* Routes        |
          |  (Telemetry/EAOS v2)  |           |  (Business Modules)   |
          +───────────────────────+           +───────────────────────+
```

---

### Expose Endpoints Directory

#### 1. EAOS v2 Telemetry & Monitoring APIs

##### `GET /system/runtimes` (Also mapped on `/api/system/runtimes`)
* **Purpose**: Fetches the list of all 23 registered runtimes with their active status and hardware consumption metrics.
* **Authentication**: Internal System Token / Admin Session
* **Response Payload Format**:
```json
{
  "success": true,
  "data": [
    {
      "id": "publishing-worker",
      "name": "Publishing Worker Runtime",
      "status": "running",
      "uptimeSeconds": 1500,
      "healthMetrics": {
        "restartCount": 0,
        "memoryUsageBytes": 45000000,
        "cpuUsagePercent": 2
      }
    }
  ],
  "error": null
}
```
* **Status**: `DONE`
* **Owner**: Core Kernel Team

##### `GET /system/runtime/health` (Also mapped on `/api/system/runtime/health`)
* **Purpose**: Generates an aggregated system-wide operational report.
* **Authentication**: Internal System Token / Admin Session
* **Response Payload Format**:
```json
{
  "success": true,
  "data": {
    "systemStatus": "healthy",
    "totalCount": 23,
    "runningCount": 23,
    "failedCount": 0,
    "stoppedCount": 0,
    "timestamp": "2026-08-03T00:30:00.000Z"
  },
  "error": null
}
```
* **Status**: `DONE`
* **Owner**: Core Kernel Team

##### `GET /system/runtime/:id` (Also mapped on `/api/system/runtime/:id`)
* **Purpose**: Fetches the detailed operational trace of a single runtime.
* **Authentication**: Internal System Token / Admin Session
* **Status**: `DONE`
* **Owner**: Core Kernel Team

---

#### 2. Business Feature Domain APIs

##### `GET /api/youtube/channels`
* **Purpose**: Returns linked YouTube channels.
* **Authentication**: Standard User Session / OAuth Profile
* **Status**: `DONE`
* **Owner**: Video Automation Team

##### `POST /api/youtube/channels/connect`
* **Purpose**: Completes YouTube channel OAuth handshakes.
* **Authentication**: Standard User Session / OAuth Profile
* **Status**: `DONE`
* **Owner**: Video Automation Team

##### `GET /api/youtube/videos`
* **Purpose**: Returns the list of video creation and upload items.
* **Authentication**: Standard User Session / OAuth Profile
* **Status**: `DONE`
* **Owner**: Video Automation Team

##### `POST /api/youtube/videos/upload`
* **Purpose**: Triggers direct resumable chunked video upload task.
* **Authentication**: Standard User Session / OAuth Profile
* **Status**: `DONE`
* **Owner**: Video Automation Team

##### `GET /api/agents`
* **Purpose**: Returns the active team of AI sub-agents and operations personas.
* **Authentication**: Corporate User Session
* **Status**: `DONE`
* **Owner**: AI Core Engineering Team

##### `POST /api/agents`
* **Purpose**: Instantiates a new AI sub-agent with specialized instructions.
* **Authentication**: Admin Session
* **Status**: `DONE`
* **Owner**: AI Core Engineering Team

##### `GET /api/planner/plans`
* **Purpose**: Retrieves all multi-step strategic plans.
* **Authentication**: Corporate User Session
* **Status**: `DONE`
* **Owner**: Strategic Intelligence Team

##### `POST /api/planner/plan`
* **Purpose**: Pushes a new tactical directive to the planning model queue.
* **Authentication**: Executive Session
* **Status**: `DONE`
* **Owner**: Strategic Intelligence Team

---

### Dependencies
* **Core Router**: Enforced inside `/server.ts` using Express middleware.
* **Cross-Origin Policy**: Governed by server-side CORS headers targeting permitted iframe workspace sources.

---

### Current Status
* **REST Routing Layers**: `DONE`
* **System Monitoring Endpoints (Task 7)**: `DONE`

---

### Future Status
* **Rate Throttling Middleware Integration**: `PLANNED`
* **API Versioning Namespace Setup (`/api/v1/*`)**: `PLANNED`

---

### Technical Notes
The Express router registers `/system/*` endpoints BEFORE Vite middlewares. This prevents Vite's asset-serving catch-all route (`*`) from intercepting backend system telemetry calls, guaranteeing consistent API availability even if the frontend experiences build-time issues.

---

### Risk
* **Telemetry Exposure**: Unauthenticated access to `/system/runtimes` can leak sensitive hardware metrics or platform information. (Mitigated by internal security authentication tokens in production).

---

### Roadmap
* **COMPLETED**: Standardized endpoint structures and integrated EAOS v2 telemetries.
* **CURRENT**: Sustaining complete route mapping.
* **NEXT**: Writing middleware to authenticate endpoints against JWT policies.
* **FUTURE**: Full Open-API / Swagger spec compilation automatically from code comments.
