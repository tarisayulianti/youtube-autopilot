# RENDER ENGINE REST API SPECIFICATION

This document details the HTTP endpoints published under `/api/render`.

---

### GET `/api/render/jobs`
*   **Description**: Retrieves the full list of compiled and active video render jobs.
*   **Response Schema**:
    ```json
    {
      "success": true,
      "jobs": [
        {
          "id": "mrender-123",
          "status": "READY",
          "progress": 100,
          "outputResolution": "1280x720",
          "fps": 30,
          "ownerJob": "cfjob-456",
          "history": [ ... ],
          "outputMetadata": {
            "outputPath": "https://assets.mixkit.co/...",
            "resolution": "1280x720",
            "codec": "H.264 / AAC High profile",
            "bitrate": "6500 kbps",
            "duration": 15.2,
            "fileSize": "12.31 MB"
          }
        }
      ]
    }
    ```

---

### GET `/api/render/health`
*   **Description**: Exposes detailed G-Engine status metrics and threads loads.
*   **Response Schema**:
    ```json
    {
      "success": true,
      "health": {
        "status": "HEALTHY",
        "version": "G-Engine v2.0.0-BETA",
        "driver": {
          "name": "Autopilot WebGL Frame Buffer Compositor SDK",
          "initialized": true,
          "acceleration": "HARDWARE",
          "threadsCount": 4
        },
        "metrics": {
          "totalRenderedVideos": 1,
          "failedCount": 0,
          "activeQueueDepth": 0,
          "hardwareLoadPercentage": 12,
          "averageRenderSpeedFps": 58.4
        }
      }
    }
    ```

---

### POST `/api/render/render`
*   **Description**: Starts a dynamic compilation run.
*   **Payload Schema**:
    ```json
    {
      "jobId": "cfjob-123",
      "resolution": "1280x720",
      "fps": 30
    }
    ```
*   **Response Schema**:
    ```json
    {
      "success": true,
      "message": "Render orchestration pipeline started.",
      "job": { ... }
    }
    ```

---

### POST `/api/render/retry`
*   **Description**: Re-spawns a compilation for a failed or stalled task.
*   **Payload Schema**:
    ```json
    { "jobId": "mrender-123" }
    ```

---

### DELETE `/api/render/jobs/:id`
*   **Description**: Purges an orchestrator run history.
