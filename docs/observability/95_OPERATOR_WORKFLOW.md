# Sprint B2.1 — End-to-End Enterprise Operator Workflow

**Document ID:** `95_OPERATOR_WORKFLOW.md`  
**Audit Target:** Standard Operating Procedures (SOP) & Daily Enterprise Decision Workflow  
**Status:** **AUDITED & VERIFIED FROM SOURCE CODE**  
**Date:** July 27, 2026  

---

## 1. Master Operator Workflow Sequence

```
1. Workspace Boot & Health Check (Executive Pilot KPI)
   │
   ▼
2. Executive Performance Review (CEO Dashboard)
   │
   ▼
3. Performance Prediction & Drift Validation (Prediction Center)
   │
   ▼
4. Root Cause & Statistical Audit (Executive Intelligence & Causal Intelligence)
   │
   ▼
5. Action Planning & Script Generation (Recommendations & Content Factory)
   │
   ▼
6. Compliance & Policy Verification (Strategic Policy & Governance Audit)
   │
   ▼
7. Capital Allocation & Disbursement (Capital Authority)
   │
   ▼
8. Operations Monitoring & Webhook Alerts (Live Operations & Alerts)
```

---

## 2. Step-by-Step Operator Journey

---

### Step 1: Workspace Boot & Health Check
* **Selected Screen:** `Executive Pilot KPI` (`executive-pilot`)
* **Why Operator Opens It:** To ensure the system backend is healthy, API endpoints are responding with low latency (<200ms), and zero 5xx server errors exist before making business decisions.
* **What Happens:** Operator inspects top telemetry cards and HTTP status breakdown pie chart.
* **Expected Output:** System status reads `System Latency: 12ms`, `Error Rate: 0.0%`, `Database Status: Synchronized`.
* **Dependencies:** `GET /api/runtime/metrics` endpoint.

---

### Step 2: Executive Performance Review
* **Selected Screen:** `CEO Dashboard` (`ceo-dashboard`)
* **Why Operator Opens It:** To inspect macro channel metrics (subscribers, views, revenue, CTR) and trigger fresh analytics sync.
* **What Happens:** Operator clicks blue **"Sync Channel Data"** button. The system triggers background sync watchdog and recalculates performance vectors.
* **Expected Output:** Top notification banner confirms: *"Autopilot recommendations refreshed successfully!"*. Subscriber count updates to `245.3k`.
* **Dependencies:** `GET /api/channel`, `POST /api/analyze`, `sync-watchdog.ts`.

---

### Step 3: Performance Prediction & Drift Validation
* **Selected Screen:** `Prediction Center` (`prediction`)
* **Why Operator Opens It:** To test upcoming video concepts (title, category, duration) and simulate reality to verify prediction model accuracy.
* **What Happens:** Operator inputs video title `Building Autonomous AI Agents with TypeScript`, category `Tech`, duration `600s`. Clicks **"Predict Performance"**. System outputs predicted views `142,500` and CTR `8.4%`. Operator then clicks **"Simulate Reality"**.
* **Expected Output:** Prediction row logs actual vs predicted views; residual error is calculated. If MAE exceeds threshold, a yellow banner prompts: *"DRIFT DETECTED: AUTO RETRAIN TRIGGER CUE"*.
* **Dependencies:** `POST /api/predictions/predict`, `POST /api/predictions/simulate-reality`, `monitoringLogs`.

---

### Step 4: Root Cause & Statistical Audit
* **Selected Screen:** `Executive Intelligence` (`executive-intelligence`) & `Causal Intelligence` (`causal-intelligence`)
* **Why Operator Opens It:** To understand *why* performance changed and verify Pearson correlation coefficients ($r$) between video metrics.
* **What Happens:** Operator views Pearson correlation matrix showing strong positive correlation between Video Duration and Retention ($r = 0.892$). Operates Causal Intelligence graph to trace CTR drivers.
* **Expected Output:** Causal evidence tree confirms visual thumbnail contrast and title length are top drivers of high CTR.
* **Dependencies:** `feature-extractor.ts`, `correlation-engine.ts`, `causal-watchdog.ts`.

---

### Step 5: Action Planning & Script Generation
* **Selected Screen:** `Recommendations` (`recommendations`) & `Content Factory` (`content-factory`)
* **Why Operator Opens It:** To convert statistical insights into actionable video scripts and publishing schedules.
* **What Happens:** Operator reviews AI recommendation card: *"Create a 10-minute deep dive on TypeScript Agent Architecture"*. Operator clicks **"Generate Script"**.
* **Expected Output:** Content Factory generates a 4-section structured script (Hook, Intro, Main Body, CTA) with estimated speaking time of 9.5 minutes.
* **Dependencies:** `POST /api/scripts/generate`, Gemini 3.5 Model.

---

### Step 6: Compliance & Policy Verification
* **Selected Screen:** `Strategic Policy` (`strategic-policy`) & `System Integration Audit` (`system-audit`)
* **Why Operator Opens It:** To verify that planned content initiatives comply with corporate policies (e.g. max single action budget risk < 15%).
* **What Happens:** Operator clicks **"Run Compliance Check"**. Policy watchdog evaluates initiative parameters against `policies` database rules.
* **Expected Output:** Policy status returns green checkmark: `100% Policy Compliance - Zero Policy Violations Detected`.
* **Dependencies:** `policy-watchdog.ts`, `/api/system-audit/verify`.

---

### Step 7: Capital Allocation & Disbursement
* **Selected Screen:** `Capital Authority` (`revenue-capital`)
* **Why Operator Opens It:** To disburse production budget for the approved video script and log the transaction in the double-entry capital ledger.
* **What Happens:** Operator enters budget amount `$2,500` for initiative `TS-AGENT-VID-01`. Clicks **"Disburse Capital"**.
* **Expected Output:** Transaction logged in `capital_ledger`; approved budget updated; double-entry balance reconciled.
* **Dependencies:** `POST /api/revenue/capital/disburse`, `capital_ledger`.

---

### Step 8: Operations Monitoring & Webhook Alerts
* **Selected Screen:** `Live Operations` (`live-operations`) & `Alerts` (`alerts`)
* **Why Operator Opens It:** To ensure publishing automation is queued and automated Slack/Discord alerts are configured for production milestones.
* **What Happens:** Operator reviews queued background publishing jobs and clicks **"Send Test Alert"** to verify Slack notification pipeline.
* **Expected Output:** Slack webhook returns HTTP `200 OK`; notification banner confirms test packet delivered.
* **Dependencies:** `/api/youtube/status`, `/api/alerts`, `sync-watchdog.ts`.
