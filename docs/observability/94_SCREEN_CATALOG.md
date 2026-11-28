# Sprint B2.1 — Complete Screen & View Catalog

**Document ID:** `94_SCREEN_CATALOG.md`  
**Audit Target:** Exhaustive Screen-by-Screen Operator Inspection & Technical Component Audit  
**Status:** **AUDITED & VERIFIED FROM SOURCE CODE**  
**Date:** July 27, 2026  

---

## 1. Executive Command Center Screens

### 1.1 CEO Dashboard (`ceo-dashboard`)
* **1. Purpose:** High-level executive overview of channel performance, subscriber metrics, revenue trajectory, and top video performance.
* **2. Operator Actions:** Click "Sync Channel Data" to run fresh sync & recommendation cycle. Inspect subscriber and CTR trends.
* **3. Buttons:** `Sync Channel Data`, `Refresh Workspace`, `View Deep Analytics`.
* **4. Cards:** `Subscribers Summary Card`, `Total Channel Views Card`, `Watch Time Card`, `Average CTR Card`, `AI Recommendation Cards`.
* **5. Tables:** `Top Performing Videos Table` (Title, Views, CTR, Revenue, Published Date).
* **6. Charts:** `30-Day Channel Growth Area Chart`, `CTR vs Views Bar Chart`.
* **7. API Endpoints:** `GET /api/channel`, `POST /api/analyze`, `GET /api/youtube/status`.
* **8. Database Keys Updated:** `channel`, `videos`, `sync_jobs`.
* **9. Active Watchdog:** `sync-watchdog.ts` (recovers stuck sync jobs).
* **10. Intelligence Engine:** `enterprise-intelligence-core.ts` & `gemini.ts`.

---

### 1.2 Executive Intelligence Dashboard (`executive-intelligence`)
* **1. Purpose:** Deep statistical validation and feature relationship analysis across channel metrics.
* **2. Operator Actions:** Select metric pairs to compute Pearson correlation coefficients ($r$), inspect feature z-scores, and check metric volatility.
* **3. Buttons:** `Run Feature Extraction`, `Compute Pearson Correlations`, `Export Stat Report`.
* **4. Cards:** `Feature Matrix Summary Card`, `Statistical Health Index Card`, `Anomaly Detection Card`.
* **5. Tables:** `Feature Stats Table` (Feature Name, Mean, StdDev, Z-Score, Volatility), `Correlation Matrix Table`.
* **6. Charts:** `Pearson Correlation Heatmap`, `Metric Distribution Histogram`.
* **7. API Endpoints:** `GET /api/intelligence/stats`, `GET /api/intelligence/correlation`.
* **8. Database Keys Updated:** `monitoringLogs`, `intelligence`.
* **9. Active Watchdog:** `causal-watchdog.ts`.
* **10. Intelligence Engine:** `feature-extractor.ts` & `correlation-engine.ts`.

---

### 1.3 Executive Pilot KPI Dashboard (`executive-pilot`)
* **1. Purpose:** Real-time system telemetry and API runtime operational monitoring.
* **2. Operator Actions:** Monitor endpoint latency, error rates, request volume, and memory consumption.
* **3. Buttons:** `Refresh Telemetry`, `Clear Metrics Cache`, `Download Diagnostic Bundle`.
* **4. Cards:** `API Request Volume Card`, `Average Latency Card`, `Error Rate (4xx/5xx) Card`, `Memory Overhead Card`.
* **5. Tables:** `Endpoint Performance Table` (Route, Calls, Avg Duration, Error Count).
* **6. Charts:** `Latency Distribution Line Chart`, `HTTP Status Code Breakdown Pie Chart`.
* **7. API Endpoints:** `GET /api/runtime/metrics`, `GET /api/channel`.
* **8. Database Keys Updated:** `metrics`.
* **9. Active Watchdog:** `sync-watchdog.ts`.
* **10. Intelligence Engine:** System Telemetry Engine.

---

### 1.4 Live Operations Dashboard (`live-operations`)
* **1. Purpose:** Live job queue execution status and background process monitor.
* **2. Operator Actions:** Monitor active YouTube sync jobs, inspect background logs, and terminate stuck tasks.
* **3. Buttons:** `Cancel Active Job`, `Force Sync Dispatch`, `Filter Logs`.
* **4. Cards:** `Active Jobs Counter Card`, `Completed Jobs Card`, `Failed Jobs Alert Card`.
* **5. Tables:** `Background Sync Jobs Table` (Job ID, Channel, Status, Progress %, Started At, Error Log).
* **6. Charts:** `Job Throughput Timeline Chart`.
* **7. API Endpoints:** `GET /api/youtube/status`, `GET /api/logs`.
* **8. Database Keys Updated:** `sync_jobs`.
* **9. Active Watchdog:** `sync-watchdog.ts`.
* **10. Intelligence Engine:** Background Job Manager.

---

### 1.5 Enterprise Gap Analysis (`gap-analysis`)
* **1. Purpose:** Identifies operational and strategic gaps between target goals and current system outputs.
* **2. Operator Actions:** Review gap analysis reports, trigger automated audit verification rules.
* **3. Buttons:** `Execute Gap Audit`, `Generate Remediation Plan`, `Export Audit PDF`.
* **4. Cards:** `Strategic Alignment Score Card`, `Revenue Gap Card`, `System Readyness Gap Card`.
* **5. Tables:** `Detected Operational Gaps Table` (Category, Severity, Discrepancy %, Action Required).
* **6. Charts:** `Target vs Actual Radar Chart`.
* **7. API Endpoints:** `GET /api/revenue-audit/summary`, `POST /api/revenue-audit/verify`.
* **8. Database Keys Updated:** `audit_logs`.
* **9. Active Watchdog:** `policy-watchdog.ts`.
* **10. Intelligence Engine:** Audit Verification Core.

---

## 2. Autonomous Core Engine Screens

### 2.1 Prediction Center (`prediction`)
* **1. Purpose:** Predict video performance (views, CTR, engagement) before publishing and test prediction drift against simulated reality.
* **2. Operator Actions:** Fill title, category, duration inputs -> Click "Predict Performance" -> Click "Simulate Reality" to verify model drift.
* **3. Buttons:** `Predict Performance`, `Simulate Reality`, `Retrain ML Model`, `Clear History`.
* **4. Cards:** `Predicted Views Card`, `Predicted CTR Card`, `Predicted Engagement Card`, `Model Accuracy Index Card`.
* **5. Tables:** `Prediction History Table` (Video Title, Category, Predicted Views, Actual/Simulated Views, Error % Status).
* **6. Charts:** `Predicted vs Simulated Actual Scatter Plot`, `Residual Error Curve`.
* **7. API Endpoints:** `POST /api/predictions/predict`, `POST /api/predictions/simulate-reality`.
* **8. Database Keys Updated:** `predictions`, `monitoringLogs`.
* **9. Active Watchdog:** `causal-watchdog.ts`.
* **10. Intelligence Engine:** Regression Prediction Engine.

---

### 2.2 Causal Intelligence Dashboard (`causal-intelligence`)
* **1. Purpose:** Evaluates root causes of performance changes and constructs causal evidence chains.
* **2. Operator Actions:** Select an outcome event (e.g. "CTR Drop") to inspect root cause tree and confidence levels.
* **3. Buttons:** `Run Causal Inference`, `Rebuild Causal Graph`, `Export Evidence Tree`.
* **4. Cards:** `Top Root Cause Card`, `Causal Confidence Score Card`, `Evidence Nodes Counter Card`.
* **5. Tables:** `Causal Factor Table` (Factor, Impact Weight, Confidence %, Direction).
* **6. Charts:** `Directed Acyclic Graph (DAG) Tree View`.
* **7. API Endpoints:** `GET /api/causal/tree`, `POST /api/causal/evaluate`.
* **8. Database Keys Updated:** `causal_trees`.
* **9. Active Watchdog:** `causal-watchdog.ts`.
* **10. Intelligence Engine:** Causal Inference Engine.

---

### 2.3 Autonomous Planner (`autonomous-planner`)
* **1. Purpose:** Formulates multi-quarter strategic content roadmaps and resource allocation matrix.
* **2. Operator Actions:** Inspect generated quarterly plans, approve or modify strategic initiatives.
* **3. Buttons:** `Generate Strategic Roadmap`, `Approve Plan`, `Modify Constraints`.
* **4. Cards:** `Active Plan Horizon Card`, `Target Growth Velocity Card`, `Resource Budget Card`.
* **5. Tables:** `Planned Initiatives Table` (Quarter, Title, Focus Area, Expected ROI, Risk Level).
* **6. Charts:** `Gantt Roadmap Timeline`, `Budget Allocation Bar Chart`.
* **7. API Endpoints:** `GET /api/planner/plan`, `POST /api/planner/generate`.
* **8. Database Keys Updated:** `plans`.
* **9. Active Watchdog:** `planner-watchdog.ts`.
* **10. Intelligence Engine:** Strategic Planning Engine.

---

## 3. Content & Channel Operations Screens

### 3.1 Content Factory & Script Generator (`content-factory`)
* **1. Purpose:** Generates structured multi-section video scripts (Hook, Intro, Body, CTA) using Gemini AI.
* **2. Operator Actions:** Enter topic/prompt -> Click "Generate Script" -> Review section word counts and copy output.
* **3. Buttons:** `Generate Script`, `Copy Full Script`, `Export to Publishing Autopilot`.
* **4. Cards:** `Script Overview Card`, `Target Duration Card`, `Word Count Meter Card`.
* **5. Tables:** `Script Sections Table` (Section, Header, Speaking Duration, Key Points).
* **6. Charts:** `Section Word Count Breakdown Chart`.
* **7. API Endpoints:** `POST /api/scripts/generate`.
* **8. Database Keys Updated:** `scripts`.
* **9. Active Watchdog:** None.
* **10. Intelligence Engine:** Gemini 3.5 AI Model.

---

### 3.2 Model Monitoring & Drift Detector (`monitoring`)
* **1. Purpose:** Tracks prediction accuracy over time and detects ML feature drift.
* **2. Operator Actions:** Monitor MAE/RMSE drift trends; click "Manual Retrain Model" when drift alert is active.
* **3. Buttons:** `Manual Retrain Model`, `Flush Logs`, `Configure Drift Threshold`.
* **4. Cards:** `Mean Absolute Error (MAE) Card`, `Root Mean Square Error (RMSE) Card`, `Drift Alert Status Card`.
* **5. Tables:** `System Logs & Drift Events Table` (Timestamp, Event Type, MAE, Status, Action Taken).
* **6. Charts:** `Model MAE Drift Timeline Chart`.
* **7. API Endpoints:** `GET /api/logs`, `POST /api/retrain`.
* **8. Database Keys Updated:** `monitoringLogs`.
* **9. Active Watchdog:** `causal-watchdog.ts`.
* **10. Intelligence Engine:** ML Drift Detection Engine.

---

### 3.3 Alerts & Webhooks (`alerts`)
* **1. Purpose:** Manages webhook notification channels (Slack, Discord) and dispatches test alerts.
* **2. Operator Actions:** Configure webhook URL, select alert severity levels, click "Send Test Alert".
* **3. Buttons:** `Save Webhook Config`, `Send Test Alert`, `Toggle Alert Channel`.
* **4. Cards:** `Active Webhooks Card`, `Dispatched Alerts Counter Card`, `Webhook Health Status Card`.
* **5. Tables:** `Alert History Log Table` (Timestamp, Target Channel, Payload Event, Delivery Status).
* **6. Charts:** `Alert Volume Bar Chart`.
* **7. API Endpoints:** `GET /api/alerts`, `POST /api/alerts`.
* **8. Database Keys Updated:** `alerts`.
* **9. Active Watchdog:** Notification Watchdog.
* **10. Intelligence Engine:** Webhook Dispatcher.

---

## 4. Revenue & Capital Authority Screens

### 4.1 Capital Authority (`revenue-capital`)
* **1. Purpose:** Controls corporate double-entry capital allocation ledgers, budget disbursements, and reserves.
* **2. Operator Actions:** Review approved budgets, disburse capital for content initiatives, click "Run Master Reconciliation".
* **3. Buttons:** `Disburse Capital`, `Reserve Funds`, `Run Master Reconciliation`.
* **4. Cards:** `Total Approved Capital Card`, `Disbursed Budget Card`, `Available Reserves Card`, `Ledger Status Card`.
* **5. Tables:** `Capital Ledger Table` (Transaction ID, Initiative, Debited Account, Credited Account, Amount $, Timestamp).
* **6. Charts:** `Capital Allocation Waterfall Chart`.
* **7. API Endpoints:** `GET /api/revenue/capital/ledger`, `POST /api/reconciliation/run`.
* **8. Database Keys Updated:** `capital_ledger`, `reconciled_ledger`.
* **9. Active Watchdog:** `portfolio-watchdog.ts`.
* **10. Intelligence Engine:** Revenue & Capital Ledger Engine.
