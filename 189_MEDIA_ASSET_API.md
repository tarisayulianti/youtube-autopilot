# MEDIA ASSET CONTROLLER REST API REFERENCE

This document details the HTTP REST API endpoints published by the Media Asset Generation Engine.

## 1. Endpoints Base Path
All routes are mounted under the prefix `/api/media-assets`.

---

### GET `/api/media-assets`
*   **Description**: Retrieves all registered media assets inside the persistent registry.
*   **Response Schema**:
    ```json
    {
      "success": true,
      "assets": [
        {
          "assetId": "mthumb-12345",
          "assetType": "THUMBNAIL",
          "ownerJob": "cfjob-123",
          "storagePath": "data:image/svg+xml;...",
          "provider": "Gemini Imagen 3",
          "status": "SUCCESS",
          "generationTime": 810,
          "metadata": { ... }
        }
      ]
    }
    ```

---

### GET `/api/media-assets/status`
*   **Description**: Fetches aggregate metrics and telemetry statistics from the registry.
*   **Response Schema**:
    ```json
    {
      "success": true,
      "metrics": {
        "totalAssets": 12,
        "thumbnailCount": 4,
        "voiceCount": 4,
        "subtitleCount": 4,
        "totalGenerationTime": 9820,
        "activeQueueCount": 0,
        "averageTimeMs": 818
      }
    }
    ```

---

### POST `/api/media-assets/generate`
*   **Description**: Triggers compilation. Supports compiling a complete suite for a finished Content Factory Job, or creating an individual on-demand asset.
*   **Payload Types**:
    1.  **Job Pipeline Trigger**:
        ```json
        { "jobId": "cfjob-1719500000000-8888" }
        ```
    2.  **Custom Asset Trigger**:
        ```json
        {
          "assetType": "THUMBNAIL",
          "title": "Scale-to-Zero Postgres",
          "prompt": "Neon tech database cluster design blueprint",
          "provider": "Gemini Imagen 3"
        }
        ```
*   **Response Schema**:
    ```json
    {
      "success": true,
      "message": "Custom media asset compiled and registered.",
      "asset": { ... }
    }
    ```

---

### DELETE `/api/media-assets/:id`
*   **Description**: Deletes a media asset from the persistent registry.
*   **Response Schema**:
    ```json
    {
      "success": true,
      "message": "Media asset deleted successfully."
    }
    ```
