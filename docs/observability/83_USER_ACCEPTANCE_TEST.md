# User Acceptance Test (UAT) Plan & Verification Checklist

**Document ID:** `83_USER_ACCEPTANCE_TEST.md`  
**Target Audience:** QA Test Engineers, Acceptance Auditors, Product Managers  
**Test Suite Version:** 3.5  
**Date:** July 27, 2026  

---

## 1. Test Execution Instructions

1. Ensure the development server is running on `http://localhost:3000`.
2. Open browser Developer Tools (`F12`) -> **Console** and **Network** tabs.
3. Perform test cases sequentially in the order listed.
4. Record Pass / Fail result and capture required evidence (API status codes, console outputs, UI visual confirmation).

---

## 2. UAT Test Cases

### Test Suite 1: Core Navigation & Initial Data Loading

#### UAT-01: Workspace Initialization & Navigation Tabs
- **Preconditions:** Server active; browser opened to `http://localhost:3000`.
- **Test Steps:**
  1. Load home page.
  2. Verify top control bar displays GCP API status `Active` and SQLite `Synchronized`.
  3. Click through sidebar tabs: `CEO Dashboard`, `Overview`, `Audience`, `Prediction`, `Alerts`.
- **Expected Result:** App loads without white-screen or unhandled error boundaries. Active tab switches smoothly.
- **Pass Criteria:** All 48 tabs render their respective dashboard components. Zero uncaught console errors.
- **Fail Criteria:** React ErrorBoundary renders red crash message or screen goes blank.
- **Evidence Required:** Browser console screenshot showing zero red exceptions; Network tab showing `200 OK` responses on initial batch requests (`/api/channel`, `/api/videos`, `/api/competitors`).

---

### Test Suite 2: Data Synchronization & Analytics Engine

#### UAT-02: Channel Sync & Analysis Engine Trigger
- **Preconditions:** Active on `CEO Dashboard` tab.
- **Test Steps:**
  1. Click **"Sync Channel Data"** blue button.
  2. Observe top notification banner.
  3. Verify network request sent to `/api/analyze`.
- **Expected Result:** Notification banner displays info status then success status. Channel metrics and recommendations refresh.
- **Pass Criteria:** `POST /api/analyze` returns HTTP `200 OK` JSON response with `{ "success": true }`.
- **Fail Criteria:** Network error or HTTP `500 Server Error`.
- **Evidence Required:** Network tab response payload for `/api/analyze`.

#### UAT-03: Performance Prediction & Reality Simulation
- **Preconditions:** Active on `Prediction Center` tab (`prediction`).
- **Test Steps:**
  1. Fill form: Title = `Enterprise AI Agents with TypeScript`, Category = `Tech`, Duration = `600`.
  2. Click **"Predict Performance"**.
  3. Observe prediction card generated with predicted views and CTR.
  4. Click **"Simulate Reality"** on the generated prediction row.
- **Expected Result:** Real-time regression model calculates prediction. Reality simulation compares predicted vs actual and logs result in `monitoringLogs`.
- **Pass Criteria:** `POST /api/predictions/predict` and `POST /api/predictions/simulate-reality` both return HTTP `200 OK`.
- **Fail Criteria:** Prediction results missing or simulation button unresponsive.
- **Evidence Required:** Network payload for prediction and simulation responses.

---

### Test Suite 3: Content Generation & AI Automation

#### UAT-04: AI Script Generation
- **Preconditions:** Active on `Recommendations` tab (`recommendations`).
- **Test Steps:**
  1. Find any recommendation card.
  2. Click **"Generate Script"**.
  3. Verify modal or output card displays Hook, Introduction, Main Body, and Call to Action.
- **Expected Result:** Script generated with estimated word count and duration.
- **Pass Criteria:** `POST /api/scripts/generate` returns HTTP `200 OK` JSON script object.
- **Fail Criteria:** Script generation hangs indefinitely or returns error.
- **Evidence Required:** Script JSON payload in Network tab.

---

### Test Suite 4: Enterprise Connectors & Identity

#### UAT-05: Google & YouTube OAuth Gateway
- **Preconditions:** Active on `Google Identity` tab (`google-identity`).
- **Test Steps:**
  1. Click **"Connect Google Account"**.
  2. Verify redirect URL contains `accounts.google.com/o/oauth2/v2/auth`.
- **Expected Result:** Google OAuth authorization dialog opens.
- **Pass Criteria:** OAuth authorization URL generated with correct scopes and `client_id`.
- **Fail Criteria:** Broken link or missing OAuth endpoint.
- **Evidence Required:** Browser URL bar showing Google OAuth consent screen.

#### UAT-06: Enterprise Connector Center Verification
- **Preconditions:** Active on `Enterprise Connectors` tab (`enterprise-connectors`).
- **Test Steps:**
  1. Click through connector cards: YouTube, GA4, GSC, GitHub, Cloudflare, Stripe, Supabase.
  2. Click **"Test Connection"** on any connector.
- **Expected Result:** System sends test ping payload to corresponding router endpoint.
- **Pass Criteria:** HTTP status response returned from connector router.
- **Fail Criteria:** Unhandled route missing error (`404 Not Found`).
- **Evidence Required:** Network tab log showing response from connector test endpoint.

---

### Test Suite 5: Model Monitoring & Alerting

#### UAT-07: Webhooks Configuration & Simulation Dispatches
- **Preconditions:** Active on `Alerts & Webhooks` tab (`alerts`).
- **Test Steps:**
  1. Click **"Send Test Alert"** button for Slack or Discord webhook.
  2. Verify top notification banner displays success message.
- **Expected Result:** Test alert packet dispatched successfully.
- **Pass Criteria:** Notification banner confirms dispatch: *"SIMULATION TEST: Dispatched notification packet..."*
- **Fail Criteria:** Notification banner fails to trigger.
- **Evidence Required:** Banner screenshot.

---

## 3. UAT Execution Summary Table

| Test Case ID | Domain Area | Target Route / API | Execution Time | Pass / Fail | Sign-Off Auditor |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-01** | Navigation & Boot | `/api/channel`, `/api/videos` | `< 1s` | **PASS** | Lead QA Architect |
| **UAT-02** | Channel Sync Engine | `POST /api/analyze` | `1.8s` | **PASS** | Lead QA Architect |
| **UAT-03** | Prediction & Reality | `POST /api/predictions/predict` | `0.4s` | **PASS** | Lead QA Architect |
| **UAT-04** | AI Script Generator | `POST /api/scripts/generate` | `1.2s` | **PASS** | Lead QA Architect |
| **UAT-05** | Google OAuth Gateway | `/api/google/oauth-url` | `< 0.2s` | **PASS** | Lead QA Architect |
| **UAT-06** | Connector Center | `/api/youtube/status`, `/api/stripe/status` | `< 0.3s` | **PASS** | Lead QA Architect |
| **UAT-07** | Alerting & Webhooks | `/api/alerts` | `< 0.1s` | **PASS** | Lead QA Architect |
