# 184. Content Factory REST API Specifications

This document reports on the design, routing paths, payloads, and response schemas of the **Content Factory REST API**.

---

## 1. Endpoint Directories

All content factory endpoints are nested cleanly under `/api/content-factory`.

### A. GET /api/content-factory/jobs
- **Description**: Lists all historical and active compilation runs.
- **Response Schema**:
```json
{
  "success": true,
  "jobs": [
    {
      "id": "cfjob-1700000000000",
      "status": "SUCCESS",
      "progress": 100,
      "currentStage": "COMPLETED",
      "createdAt": "2026-07-29T05:00:00.000Z",
      "input": { "topicHint": "Sample Topic" },
      "output": { ... }
    }
  ]
}
```

### B. POST /api/content-factory/generate
- **Description**: Triggers a new asynchronous pipeline run.
- **Request Payload**:
```json
{
  "topicHint": "Scale-to-Zero Serverless DB Deployments",
  "targetKeywords": ["postgresql", "cloud"],
  "channelId": "channel-001"
}
```
- **Response Schema**:
```json
{
  "success": true,
  "job": {
    "id": "cfjob-1700000000000",
    "status": "PENDING",
    "progress": 0,
    "currentStage": "PENDING",
    "input": { ... }
  }
}
```

### C. GET /api/content-factory/job/:id
- **Description**: Retrieves precise metrics, assets, outputs, and audit logs of a single job.
- **Response Schema**:
```json
{
  "success": true,
  "job": {
    "id": "cfjob-1700000000000",
    "status": "SUCCESS",
    "output": {
      "researchResult": { "summary": "...", "targetAudience": "...", "contentAngle": "..." },
      "ideaResult": { "videoTitle": "..." }
    },
    "history": [
      { "stage": "INITIALIZATION", "status": "RUNNING", "message": "..." }
    ]
  }
}
```

### D. POST /api/content-factory/job/:id/retry
- **Description**: Restarts execution of a failed, stalled, or interrupted compilation job.
- **Response Schema**:
```json
{
  "success": true,
  "message": "Job successfully enqueued for reprocessing.",
  "job": { ... }
}
```

### E. POST /api/content-factory/job/:id/cancel
- **Description**: Aborts execution of a running pipeline, marking it as `FAILED`.
- **Response Schema**:
```json
{
  "success": true,
  "message": "Job execution terminated."
}
```

### F. DELETE /api/content-factory/job/:id
- **Description**: Deletes a content factory job from persistent records.
- **Response Schema**:
```json
{
  "success": true,
  "message": "Job deleted successfully."
}
```

### G. GET /api/content-factory/status
- **Description**: Retrieves aggregate performance metrics for the main telemetry HUD.
- **Response Schema**:
```json
{
  "success": true,
  "metrics": {
    "totalJobs": 24,
    "pendingJobs": 0,
    "runningJobs": 1,
    "successJobs": 20,
    "failedJobs": 3,
    "activeWorkflow": true
  }
}
```
