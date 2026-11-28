# 459: Operations Center API Reference
## Sprint C9.9 — Autonomous CEO Platform

---

## 1. REST Endpoint Specifications

All endpoints return standardized JSON formatted responses:
```json
{
  "success": boolean,
  "data": object | array | null,
  "error": object | null
}
```

---

## 2. API Endpoints Catalog

### 2.1 Retrieve Platform Overview
* **HTTP Method:** `GET`
* **Route:** `/api/operations-center/overview`
* **Response Data Scheme:** Includes core microservices statuses, unresolved incident numbers, and active maintenance counts.

### 2.2 List Fleet Nodes
* **HTTP Method:** `GET`
* **Route:** `/api/operations-center/fleet`
* **Response Data Scheme:** Array of fleet container nodes containing CPU usage, memory buffers, region code, and deploy version.

### 2.3 Declare Incident
* **HTTP Method:** `POST`
* **Route:** `/api/operations-center/incidents/declare`
* **Payload:**
  ```json
  {
    "title": "Database connection pooling warning",
    "severity": "P2",
    "serviceAffected": "API Platform",
    "initialNote": "Connection timeout logged under concurrency test."
  }
  ```

### 2.4 Resolve Incident
* **HTTP Method:** `POST`
* **Route:** `/api/operations-center/incidents/resolve`
* **Payload:**
  ```json
  {
    "incidentId": "inc-101",
    "rootCause": "Postgres connections pool saturated.",
    "mitigation": "Raised max connections pool config to 150."
  }
  ```

### 2.5 Schedule Maintenance Window
* **HTTP Method:** `POST`
* **Route:** `/api/operations-center/maintenance/schedule`
* **Payload:**
  ```json
  {
    "title": "Postgres schema partition extension",
    "type": "SCHEDULED",
    "targetRegion": "us-central1",
    "startTime": "2026-08-10T02:00:00Z",
    "endTime": "2026-08-10T04:00:00Z"
  }
  ```

### 2.6 Run SRE Platform Self-Certification
* **HTTP Method:** `GET`
* **Route:** `/api/operations-center/certify`
* **Response Data Scheme:** Run-rate scoring, incident validation report, SLA compatibility matrix, and overall certification verdict (PASS/FAIL).
