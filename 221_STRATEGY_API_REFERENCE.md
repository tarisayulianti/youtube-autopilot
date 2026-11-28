# 221 - STRATEGY API REFERENCE

## REST API Endpoints (`/api/strategy/*`)

---

### 1. Engine Health & Status
**Endpoint**: `GET /api/strategy/health`  
**Description**: Returns operational health, engine status, runtime uptime, decision counts, and channel strategic score.

**Response (200 OK)**:
```json
{
  "success": true,
  "engineStatus": "HEALTHY",
  "version": "1.0.0-C5.3",
  "runtimeSeconds": 182,
  "lastAnalysisAt": "2026-07-29T13:50:00.000Z",
  "reportsGenerated": 4,
  "forecastAccuracy": 91.8,
  "learningStatus": "ACTIVE",
  "decisionCount": 4,
  "averageConfidence": 94,
  "averageROI": 1412.5,
  "channelScore": 91
}
```

---

### 2. Strategic Intelligence Dashboard Cockpit
**Endpoint**: `GET /api/strategy/dashboard`  
**Description**: Returns complete business analysis dataset for the CEO Dashboard Cockpit.

---

### 3. CEO Strategic Reports
**Endpoint**: `GET /api/strategy/reports`  
**Description**: Fetches all versioned CEO reports.

---

### 4. Comprehensive Channel KPIs
**Endpoint**: `GET /api/strategy/kpis?period=MONTHLY`  
**Description**: Returns current vs previous period comparisons across all core channel metrics.

---

### 5. Long-Term Growth Forecast
**Endpoint**: `GET /api/strategy/forecast`  
**Description**: Returns 3-month, 6-month, and 12-month projected views, revenue, subscribers, and RPM.

---

### 6. Portfolio & Budget Allocation
**Endpoint**: `GET /api/strategy/portfolio`  
**Description**: Returns category allocation, risk scores, and diversification indices.

---

### 7. Executive Decisions
**Endpoint**: `GET /api/strategy/executive`  
**Description**: Returns list of prioritized CEO-level decisions.

---

### 8. Run Full Business Analysis
**Endpoint**: `POST /api/strategy/analyze`  
**Description**: Triggers end-to-end macro channel analysis pipeline.

---

### 9. Generate CEO Report
**Endpoint**: `POST /api/strategy/generate-report`  
**Request Body**: `{ "reportType": "MONTHLY" }`
