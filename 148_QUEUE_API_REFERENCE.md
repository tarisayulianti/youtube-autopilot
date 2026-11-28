# Module 15 Queue API Reference

This document maps all REST endpoints registered under `/api/publishing/queue`.

---

## 1. Retrieve Queue State & History Feed

```http
GET /api/publishing/queue
```
*   **Description**: Retrieves the complete array of tasks in the queue and the entire immutable audit history log.
*   **Request Headers**: `Content-Type: application/json`
*   **Success Response** (`200 OK`):
    ```json
    {
      "success": true,
      "queue": [],
      "history": []
    }
    ```

---

## 2. Enqueue Custom Task

```http
POST /api/publishing/queue
```
*   **Description**: Creates and registers a new task inside the database queue, automatically generating a unique ID and appending an initial `ENQUEUE` audit entry.
*   **Payload Schema**:
    ```json
    {
      "channelId": "channel-001",
      "taskType": "publish_video",
      "priority": "high",
      "createdBy": "operator",
      "payload": {
        "title": "Mastering Gemini 3.5: Step-by-Step AI Agent Engineering",
        "description": "Deep-dive walkthrough.",
        "category": "Tech"
      }
    }
    ```
*   **Success Response** (`201 Created`):
    ```json
    {
      "success": true,
      "task": { "id": "task_1722238472912", "status": "PENDING", ... }
    }
    ```

---

## 3. Trigger Pipeline Execution

```http
POST /api/publishing/queue/:id/execute
```
*   **Description**: Simulates the full stateful life-cycle transition of a task through `'RUNNING'` and automatically to `'SUCCESS'` or `'FAILED'`, validating execution steps.
*   **Success Response** (`200 OK`):
    ```json
    {
      "success": true,
      "task": { "id": "task-xyz", "status": "SUCCESS", "attempts": 1 }
    }
    ```

---

## 4. Reset & Retry Task

```http
POST /api/publishing/queue/:id/retry
```
*   **Description**: Resets a failed or cancelled task back to the `RETRYING` state, appending a diagnostic retry audit.
*   **Success Response** (`200 OK`):
    ```json
    {
      "success": true,
      "task": { "id": "task-xyz", "status": "RETRYING" }
    }
    ```

---

## 5. Force Halt & Cancel Task

```http
POST /api/publishing/queue/:id/cancel
```
*   **Description**: Transitions a task in an active state (`PENDING`, `WAITING`, `RUNNING`, `RETRYING`) into a terminal `CANCELLED` state.
*   **Success Response** (`200 OK`):
    ```json
    {
      "success": true,
      "task": { "id": "task-xyz", "status": "CANCELLED" }
    }
    ```

---

## 6. Delete Task

```http
DELETE /api/publishing/queue/:id
```
*   **Description**: Permanently purges a task from the active queue array, and records a final cleanup audit log.
*   **Success Response** (`200 OK`):
    ```json
    {
      "success": true,
      "message": "Task and associated history purged successfully"
    }
    ```
