# 227 - EXECUTIVE API REFERENCE

## REST API Endpoints (`/api/executive/*`)

---

### 1. Engine Health & Status
**Endpoint**: `GET /api/executive/health`  
**Description**: Returns telemetry, health score, decision counts, runtime seconds, and governance metrics.

**Response (200 OK)**:
```json
{
  "success": true,
  "engineStatus": "HEALTHY",
  "version": "1.0.0-C5.4",
  "runtimeSeconds": 142,
  "lastAnalysisAt": "2026-07-29T14:10:00.000Z",
  "reportsGenerated": 5,
  "governanceScore": 98.2,
  "learningStatus": "ACTIVE",
  "decisionCount": 4,
  "averageConfidence": 95,
  "averageROI": 1627.0,
  "businessScore": 91
}
```

---

### 2. Executive Cockpit Dashboard
**Endpoint**: `GET /api/executive/dashboard`  
**Description**: Returns full dataset for the Executive Cockpit UI.

---

### 3. CEO Reports History
**Endpoint**: `GET /api/executive/reports`  
**Description**: Returns versioned executive CEO reports.

---

### 4. Strategic Missions
**Endpoint**: `GET /api/executive/missions`  
**Description**: Returns active corporate missions.

---

### 5. Measurable Goals
**Endpoint**: `GET /api/executive/goals`  
**Description**: Returns active goals with targets, current values, gaps, and progress percentages.

---

### 6. Quarterly OKRs
**Endpoint**: `GET /api/executive/okrs`  
**Description**: Returns quarterly OKRs with key results and status.

---

### 7. Resource Capacity
**Endpoint**: `GET /api/executive/resources`  
**Description**: Returns system compute resources (CPU, GPU, RAM, Disk, AI tokens) and scaling recommendations.

---

### 8. Business Risk Assessment
**Endpoint**: `GET /api/executive/risks`  
**Description**: Returns prioritized business risks and mitigations.

---

### 9. Executive CEO Decisions
**Endpoint**: `GET /api/executive/decisions`  
**Description**: Returns prioritized CEO decisions with rationale and expected ROI.

---

### 10. Run Business Governance Analysis
**Endpoint**: `POST /api/executive/analyze`  
**Description**: Triggers full end-to-end corporate analysis.

---

### 11. Generate CEO Executive Report
**Endpoint**: `POST /api/executive/generate-report`  
**Request Body**: `{ "reportType": "MONTHLY" }`
