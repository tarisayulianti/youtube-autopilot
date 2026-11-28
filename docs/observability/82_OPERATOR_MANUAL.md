# Enterprise Platform Operator Manual

**Document ID:** `82_OPERATOR_MANUAL.md`  
**Target Audience:** Non-Developer Enterprise Operators, QA Testers, Executive Administrators  
**System Version:** YouTube AI Autopilot & Enterprise Intelligence Platform v3.5  
**Date:** July 27, 2026  

---

## 1. Quick Start & Operating Fundamentals

### 1.1 How to Launch & Access the Platform
1. Open any standard modern web browser (Google Chrome, Mozilla Firefox, or Microsoft Edge).
2. Navigate to the development application URL: `http://localhost:3000`.
3. The platform loads instantly in **Dark High-Contrast Mode**. No initial login page is required as local workspace authentication defaults to active administrator mode.

### 1.2 System Navigation Layout
- **Left Navigation Bar (Sidebar):** Contains all 48 operational dashboards organized into 6 functional groups.
- **Top Control Bar:** Displays workspace title, GCP API status indicator (`Active`), SQLite database sync status (`Synchronized`), and real-time alert notifications banner.
- **Main Workspace Viewport:** Renders the selected active dashboard view.

---

## 2. Operating Procedures by Functional Domain

---

### Domain A: Executive Command Center (`ceo-dashboard`, `executive-intelligence`)

#### 2.1 Operating the CEO Dashboard
- **Purpose:** Monitor total subscriber count, total channel views, watch time hours, and click-through rate (CTR) while executing automated channel analysis.
- **Prerequisites:** System running on `http://localhost:3000`.
- **Step-by-Step Usage:**
  1. Click **"CEO Dashboard"** in the left sidebar.
  2. View top metric cards: Subscribers (e.g. `245.3k`), Views (`4.89M`), CTR (`6.8%`).
  3. Click the blue **"Sync Channel Data"** button at top right.
  4. Observe top notification banner: *"Initializing deep YouTube Data crawl API connection..."*
  5. Wait 2 seconds until the banner updates to: *"Autopilot recommendations refreshed successfully!"*
- **Expected UI Behavior:** Progress spinner activates on the sync button and metrics update seamlessly.
- **Expected API Calls:** `GET /api/channel`, `POST /api/analyze`.
- **Expected Database Changes:** `db.json` updates channel timestamp and recommendations list.
- **Expected Logs:** Express server console outputs: `[API Metrics] POST /api/analyze 200 OK`.
- **Failure Recovery:** If sync fails or times out, click **"Refresh Workspace"** in top toolbar or re-trigger **"Sync Channel Data"**.

#### 2.2 Operating Executive Intelligence
- **Purpose:** Inspect real-time mathematical feature stats, Pearson correlation coefficients, and causal inference chains.
- **Step-by-Step Usage:**
  1. Click **"Executive Intelligence"** in sidebar.
  2. Review the statistical validation matrix: Mean, StdDev, Z-Score, Volatility.
  3. Select any two metric vectors to view live Pearson $r$ correlation value (e.g., $r = 0.9833$).
- **Expected UI Behavior:** High-contrast charts and correlation matrix render instantly without flickering.
- **Expected API Calls:** `GET /api/intelligence/stats`, `GET /api/intelligence/correlation`.

---

### Domain B: Content & AI Operations (`overview`, `prediction`, `recommendations`, `content-factory`)

#### 2.3 Operating the Prediction Center
- **Purpose:** Predict video performance (views, CTR, engagement) before publishing and test prediction drift against actual simulated reality.
- **Step-by-Step Usage:**
  1. Click **"Prediction Center"** in sidebar.
  2. Scroll to the **"Run New Video Performance Prediction"** card.
  3. Enter Video Title: `Building an Autonomous AI Agent in TypeScript`.
  4. Select Category: `Tech & AI Software Development`.
  5. Enter Target Duration: `600` seconds (10 minutes).
  6. Click **"Predict Performance"**.
  7. View results card: Predicted Views (e.g. `142,500`), Predicted CTR (`8.4%`), Predicted Engagement (`11,200`).
  8. Click **"Simulate Reality"** on any prediction row to test model drift.
- **Expected UI Behavior:** If simulated reality deviates significantly from prediction, a yellow banner triggers: *"DRIFT DETECTED: AUTO RETRAIN TRIGGER CUE"*.
- **Expected API Calls:** `POST /api/predictions/predict`, `POST /api/predictions/simulate-reality`.
- **Expected Database Changes:** New prediction entry appended to `predictions` array; error log added to `monitoringLogs`.
- **Failure Recovery:** If drift warning appears, click **"Retrain ML Model"** button in Monitoring tab to reset neural weights.

#### 2.4 Operating the Content Factory & Script Generator
- **Purpose:** Generate full multi-section video scripts (Hook, Intro, Body, Call-to-Action) using Gemini AI.
- **Step-by-Step Usage:**
  1. Click **"Content Factory"** in sidebar (or navigate to **"Recommendations"** and click **"Generate Script"** on any recommendation card).
  2. View generated script sections with estimated word counts and speaking duration.
  3. Click **"Copy Script"** or **"Export to Publishing Autopilot"**.
- **Expected API Calls:** `POST /api/scripts/generate`.

---

### Domain C: Enterprise Connectors (`google-identity`, `enterprise-connectors`)

#### 2.5 Connecting Google & YouTube OAuth
- **Purpose:** Authorize live connection to real YouTube Channel analytics, GA4 properties, and Search Console.
- **Step-by-Step Usage:**
  1. Click **"Google Identity"** in sidebar.
  2. Click **"Connect Google Account"**.
  3. A popup window redirects to Google's official OAuth authorization page.
  4. Log in with your Google Account and approve requested permissions (`youtube.readonly`, `yt-analytics.readonly`).
  5. Upon redirect, view green status badge: **"Google Account Connected"**.
- **Prerequisites:** `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` defined in `.env.example`.
- **Failure Recovery:** If OAuth error occurs ("Redirect URI mismatch"), check that `http://localhost:3000/api/google/callback` is registered in Google Cloud Console.

#### 2.6 Operating Enterprise Connector Center
- **Purpose:** Configure and test connection credentials for GitHub, Cloudflare, Stripe, Supabase, GA4, and Google Search Console.
- **Step-by-Step Usage:**
  1. Click **"Enterprise Connectors"** in sidebar.
  2. Select target connector tab (e.g., **"Stripe"** or **"Cloudflare"**).
  3. Enter API Key / Token in input field.
  4. Click **"Test Connection"**.
  5. View green checkmark or error diagnostic message.
- **Expected API Calls:** `POST /api/stripe/test`, `POST /api/cloudflare/test`, etc.

---

### Domain D: Strategic Governance & Capital Authority (`strategic-policy`, `revenue-capital`, `executive-council`)

#### 2.7 Operating Strategic Policy & Governance
- **Purpose:** Enforce compliance policies and review policy violations detected by background watchdogs.
- **Step-by-Step Usage:**
  1. Click **"Strategic Policy"** in sidebar.
  2. Inspect active policies list (e.g., `POL-01: Maximum Single Action Risk < 15%`).
  3. Review violation log cards.
  4. Click **"Acknowledge & Remediate"** on any policy alert.
- **Expected API Calls:** `GET /api/policy/violations`, `POST /api/policy/remediate`.

#### 2.8 Operating Capital Authority & Revenue Ledger
- **Purpose:** Review capital allocation ledgers, revenue projections, and double-entry reconciliation statements.
- **Step-by-Step Usage:**
  1. Click **"Capital Authority"** in sidebar.
  2. View Capital Allocation Ledger: Approved Budgets, Disbursed Funds, Reserved Reserves.
  3. Click **"Run Master Reconciliation"**.
  4. View output: `100% Ledger Reconciliation Balance - Zero Discrepancies`.
- **Expected API Calls:** `GET /api/revenue/capital/ledger`, `POST /api/reconciliation/run`.

---

## 3. Emergency Troubleshooting & Operator Recovery Guide

| Symptom / Error | Root Cause | Operator Recovery Step |
| :--- | :--- | :--- |
| Top banner displays: *"Express backend failed to load details"* | Server offline or restarted. | Refresh browser (`F5`). Check terminal running `npm run dev`. |
| Prediction drift warning banner won't disappear | Model accuracy dropped below threshold. | Go to **Monitoring** tab -> Click **"Manual Retrain Model"**. |
| Google OAuth button returns `400 Invalid Client` | Missing Google API credentials in `.env`. | Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to `.env` file and restart server. |
| Sync button spins indefinitely | Previous sync job stuck in running state. | The background watchdog (`sync-watchdog.ts`) automatically marks stale jobs as failed after 5 minutes. Wait 30 seconds and retry. |
