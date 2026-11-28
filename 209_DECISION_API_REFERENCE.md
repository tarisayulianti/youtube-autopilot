# 209 - AI DECISION INTELLIGENCE API REFERENCE

## REST API Endpoints

All routes are mounted under `/api/decision`.

---

### 1. Engine Health Check
**Endpoint**: `GET /api/decision/health`  
**Description**: Returns operational health, queue size, average decision latency, and precision metrics.

**Response (200 OK)**:
```json
{
  "success": true,
  "engineStatus": "HEALTHY",
  "status": "Running",
  "currentCandidate": null,
  "queueSize": 0,
  "averageDecisionTimeMs": 145,
  "averageConfidence": 84.5,
  "averagePredictionAccuracy": 91.2,
  "engineUptimeSec": 320,
  "totalCandidatesEvaluated": 12
}
```

---

### 2. Candidate List & Top Rankings
**Endpoint**: `GET /api/decision/candidates`  
**Description**: Returns evaluated candidates along with the top 10 candidates ranked by Decision Score.

**Response (200 OK)**:
```json
{
  "success": true,
  "totalCount": 12,
  "candidates": [...],
  "rankedTopCandidates": [
    {
      "rank": 1,
      "candidateId": "cand-17123",
      "topic": "Autonomous AI Agent Frameworks in 2026",
      "overallScore": 88,
      "tier": "EXCELLENT",
      "status": "APPROVED",
      "action": "Should Publish",
      "expectedViews": 38500,
      "expectedCTR": 10.4,
      "expectedRevenue": 265
    }
  ]
}
```

---

### 3. Get Decision Results
**Endpoint**: `GET /api/decision/results?candidateId={candidateId}`  
**Description**: Fetches detailed evaluation, prediction, confidence, strategy, A/B testing, and regeneration details for a specific candidate or all candidates.

---

### 4. Evaluate Candidate
**Endpoint**: `POST /api/decision/evaluate`  
**Description**: Evaluates a new candidate payload through the complete Decision Engine pipeline.

**Request Body**:
```json
{
  "topic": "Autonomous AI Architectures",
  "targetKeywords": ["AI", "Agents", "Architecture"],
  "trendScore": 88
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "result": {
    "candidateId": "cand-17123",
    "overallScore": 88,
    "tier": "EXCELLENT",
    "status": "APPROVED",
    "prediction": { ... },
    "confidence": { ... },
    "strategy": { ... },
    "abTest": { ... },
    "regeneration": { ... },
    "reasoning": [ ... ]
  }
}
```

---

### 5. Trigger Regeneration
**Endpoint**: `POST /api/decision/regenerate`  
**Description**: Requests targeted component regeneration for a candidate.

**Request Body**:
```json
{
  "candidateId": "cand-17123",
  "targetComponent": "script"
}
```

---

### 6. Generate A/B Test Config
**Endpoint**: `POST /api/decision/abtest`  
**Description**: Computes A/B testing variations for Title, Thumbnail, Description, and Publish Time.

---

### 7. Get Audit Timeline Log
**Endpoint**: `GET /api/decision/history`  
**Description**: Returns full audit trail log entries for all decision engine state transitions.
