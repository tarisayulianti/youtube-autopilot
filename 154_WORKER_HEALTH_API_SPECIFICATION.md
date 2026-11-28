# Background Worker Health API Specification

## 1. Overview
The worker exposes its live state and accumulated performance metrics through a secure GET endpoint. This allows dashboards and orchestration systems to monitor health, detect bottlenecks, and trace active execution threads.

---

## 2. API Endpoint
* **Path**: `/api/publishing/worker`
* **Method**: `GET`
* **Authentication**: None (Internal Management API)
* **Format**: `JSON`

---

## 3. Response Structure
### Success Response (200 OK)
```json
{
  "success": true,
  "worker": {
    "status": "Running",
    "running": true,
    "idle": false,
    "currentTask": {
      "id": "qtask-17188294123",
      "createdAt": "2026-07-29T03:40:48.000Z",
      "updatedAt": "2026-07-29T03:41:00.000Z",
      "status": "RUNNING",
      "priority": "high",
      "channelId": "channel-001",
      "videoId": null,
      "taskType": "publish_video",
      "createdBy": "operator",
      "attempts": 1,
      "lastError": null,
      "startedAt": "2026-07-29T03:41:10.000Z",
      "finishedAt": null,
      "workerId": "worker-node-1v92a8c3d",
      "executionTime": null,
      "progress": 55,
      "lockTimestamp": "2026-07-29T03:41:10.000Z",
      "payload": {
        "title": "I Built an AI Agent to Run My YouTube Channel on Autopilot",
        "category": "Tech"
      }
    },
    "tasksCompleted": 12,
    "tasksFailed": 1,
    "tasksRetried": 3,
    "averageExecutionTime": 4400,
    "lastActivity": "2026-07-29T03:41:20.123Z",
    "workerId": "worker-node-1v92a8c3d"
  }
}
```

---

## 4. Fields Definition
* **status**: Global execution status (`Running` | `Idle` | `Shutdown`).
* **running**: Boolean indicator matching if a task is actively being processed.
* **idle**: Boolean indicator matching if the worker is scanning but not executing.
* **currentTask**: Holds full metadata and live progress of the task in-flight (or `null` if idle).
* **tasksCompleted**: Cumulative successfully processed tasks.
* **tasksFailed**: Cumulative jobs transitioned to permanent terminal `FAILED` status.
* **tasksRetried**: Cumulative count of intermediate failure retry triggers.
* **averageExecutionTime**: Rolling average duration of successful pipeline processing (in ms).
* **lastActivity**: Timestamp of last loop scan or state transition.
* **workerId**: Transient unique identifier of the node.
