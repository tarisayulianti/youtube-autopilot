# Enterprise Platform Comprehensive User Guide & Operator Manual

**Document ID:** `99_ENTERPRISE_USER_GUIDE.md`  
**Target Audience:** Operators, Testers, Content Directors, Executive Administrators  
**System Version:** Enterprise YouTube Autopilot Platform v3.5  
**Date:** July 27, 2026  

---

## 1. Introduction & Operating Philosophy

This manual provides complete step-by-step instructions for operating every feature in the platform. Every section details what the feature is, when to use it, how to use it, expected outputs, practical example scenarios, common operator mistakes, and failure recovery procedures.

---

## 2. Group 1: Executive Command Center

### 2.1 CEO Dashboard (`ceo-dashboard`)
* **What It Is:** Macro executive dashboard tracking subscriber growth, view counts, total watch hours, and revenue trajectories.
* **When to Use It:** Daily morning briefing and macro channel performance review.
* **How to Use It:**
  1. Click **"CEO Dashboard"** in sidebar.
  2. Review top summary metric cards.
  3. Click blue **"Sync Channel Data"** button to force a live sync with YouTube API.
* **Expected Result:** Top notification banner confirms sync complete; channel metrics and recommendations update instantly.
* **Example Scenario:** An executive wants to verify if subscriber growth accelerated after launching a new video series.
* **Common Mistakes:** Clicking "Sync Channel Data" rapidly multiple times while a sync job is already running.
* **Recovery Procedure:** If sync button spins indefinitely, wait 30 seconds for background watchdog (`sync-watchdog.ts`) to reset the job, then refresh browser (`F5`).

---

### 2.2 Executive Intelligence (`executive-intelligence`)
* **What It Is:** Statistical validation dashboard rendering Pearson correlation matrices ($r$) and feature z-scores across video metrics.
* **When to Use It:** Weekly analytics audit to discover hidden drivers of video performance.
* **How to Use It:**
  1. Click **"Executive Intelligence"** in sidebar.
  2. Select metric vectors (e.g. `Duration` vs `Retention`).
  3. Inspect Pearson correlation coefficient ($r = 0.892$).
* **Expected Result:** High-contrast correlation heatmap and feature statistics table render without lag.
* **Example Scenario:** Determining whether longer videos produce higher subscriber conversion or if short videos perform better.
* **Common Mistakes:** Misinterpreting correlation ($r$) as direct causation without checking Causal Intelligence.
* **Recovery Procedure:** Click **"Compute Pearson Correlations"** button to recalculate statistical vectors.

---

### 2.3 Executive Pilot KPI (`executive-pilot`)
* **What It Is:** System telemetry and API runtime performance monitor.
* **When to Use It:** When diagnosing platform slowness or verifying backend health.
* **How to Use It:**
  1. Click **"Executive Pilot KPI"** in sidebar.
  2. Inspect HTTP endpoint latency, call volume, and error rates.
* **Expected Result:** Visual charts show average response times (<200ms) and zero 5xx errors.
* **Example Scenario:** Checking whether API rate limiting is being triggered during heavy batch uploads.
* **Common Mistakes:** Ignoring elevated 4xx error rates caused by unconfigured API keys.
* **Recovery Procedure:** Click **"Clear Metrics Cache"** to reset telemetry counters.

---

## 3. Group 2: Content & AI Operations

### 3.1 Prediction Center (`prediction`)
* **What It Is:** Machine learning regression engine predicting views, CTR, and engagement before video publishing.
* **When to Use It:** Prior to filming or scheduling any new video project.
* **How to Use It:**
  1. Click **"Prediction Center"** in sidebar.
  2. Fill in: Title = `Enterprise AI Agents in TypeScript`, Category = `Tech`, Duration = `600s`.
  3. Click **"Predict Performance"**.
  4. Click **"Simulate Reality"** on the generated row to test prediction drift.
* **Expected Result:** System generates predicted views (`142,500`) and CTR (`8.4%`).
* **Example Scenario:** Testing two candidate video titles to see which title receives a higher predicted CTR.
* **Common Mistakes:** Entering zero or negative numbers for video duration.
* **Recovery Procedure:** If drift warning appears, navigate to **Model Monitoring** tab and click **"Manual Retrain Model"**.

---

### 3.2 Content Factory (`content-factory`)
* **What It Is:** AI script generator producing multi-section video scripts (Hook, Intro, Body, CTA) using Gemini 3.5.
* **When to Use It:** During script drafting and content production preparation.
* **How to Use It:**
  1. Click **"Content Factory"** in sidebar.
  2. Enter topic prompt -> Click **"Generate Script"**.
  3. Review generated section text and speaking duration.
* **Expected Result:** Structured script generated with estimated total word count and section breakdowns.
* **Example Scenario:** Rapidly generating a 10-minute video script outline on autonomous agent development.
* **Common Mistakes:** Leaving the prompt field empty before clicking generate.
* **Recovery Procedure:** Ensure `GEMINI_API_KEY` is present in `.env` if using custom Gemini parameters; local fallback template executes automatically if unconfigured.

---

## 4. Group 3: Enterprise Connectors & Governance

### 4.1 Google Identity (`google-identity`)
* **What It Is:** Google OAuth 2.0 PKCE authentication gateway for linking real YouTube channels.
* **When to Use It:** Initial platform setup or when renewing expired YouTube access tokens.
* **How to Use It:**
  1. Click **"Google Identity"** in sidebar.
  2. Click **"Connect Google Account"**.
  3. Complete Google OAuth consent screen in popup window.
* **Expected Result:** Green status badge displays: **"Google Account Connected"**.
* **Example Scenario:** Linking a corporate YouTube channel to enable live analytics data fetching.
* **Common Mistakes:** Mismatched redirect URIs in Google Cloud Console (`http://localhost:3000/api/google/callback`).
* **Recovery Procedure:** Verify `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.example` and restart the Express server.

---

### 4.2 Capital Authority (`revenue-capital`)
* **What It Is:** Double-entry capital allocation ledger and budget disbursement engine.
* **When to Use It:** Disbursing production funds or auditing content initiative expenditure.
* **How to Use It:**
  1. Click **"Capital Authority"** in sidebar.
  2. Review approved budgets and available reserves.
  3. Click **"Disburse Capital"** or **"Run Master Reconciliation"**.
* **Expected Result:** Double-entry ledger updates seamlessly with zero reconciliation discrepancies.
* **Example Scenario:** Allocating $2,500 production budget for a sponsored tech video.
* **Common Mistakes:** Attempting to disburse capital exceeding approved budget reserves.
* **Recovery Procedure:** Click **"Run Master Reconciliation"** to re-balance double-entry ledger accounts.
