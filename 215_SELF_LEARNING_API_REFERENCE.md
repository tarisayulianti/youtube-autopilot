# 215 - SELF LEARNING INTELLIGENCE API REFERENCE

## REST API Endpoints

All endpoints are mounted under `/api/self-learning`.

---

### 1. Health & Telemetry
**Endpoint**: `GET /api/self-learning/health`  
**Description**: Returns engine operational health, uptime, prediction accuracy, and learning queue size.

**Response (200 OK)**:
```json
{
  "success": true,
  "engineStatus": "HEALTHY",
  "version": "1.0.0-C5.2",
  "uptimeSeconds": 4820,
  "totalLearningSessions": 14,
  "knowledgeBaseSize": 15,
  "predictionAccuracy": 91.5,
  "averageError": 8.5,
  "confidenceDrift": -0.8,
  "optimizationCount": 8,
  "learningQueueSize": 0,
  "lastSessionAt": "2026-07-29T13:30:00.000Z"
}
```

---

### 2. Get Actual Metrics
**Endpoint**: `GET /api/self-learning/metrics`  
**Description**: Fetches all collected actual video performance records.

---

### 3. Get Prediction Comparisons
**Endpoint**: `GET /api/self-learning/comparisons`  
**Description**: Returns metric-by-metric comparison results for evaluated candidates.

---

### 4. Get Error Diagnostics
**Endpoint**: `GET /api/self-learning/diagnostics`  
**Description**: Returns latest diagnostic indices and historical error timeline.

---

### 5. Get Scoring Weights
**Endpoint**: `GET /api/self-learning/weights`  
**Description**: Fetches current dynamically optimized evaluation weights table.

---

### 6. Get Knowledge Base
**Endpoint**: `GET /api/self-learning/knowledge`  
**Description**: Returns all versioned knowledge base items.

---

### 7. Get Learned Patterns
- `GET /api/self-learning/patterns/titles` — Top learned title patterns & emotional hooks.
- `GET /api/self-learning/patterns/thumbnails` — Top learned thumbnail composition traits.
- `GET /api/self-learning/patterns/timing` — Optimal publishing timing windows.

---

### 8. Run Learning Loop
**Endpoint**: `POST /api/self-learning/run-learning`  
**Description**: Triggers a full self-learning pipeline execution session.

**Request Body**:
```json
{
  "syncType": "MANUAL"
}
```
