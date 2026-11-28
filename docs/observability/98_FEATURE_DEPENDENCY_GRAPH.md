# Sprint B2.1 — Comprehensive Feature Dependency & Relationship Graph

**Document ID:** `98_FEATURE_DEPENDENCY_GRAPH.md`  
**Audit Target:** Full Structural Mapping from UI Sidebar to Connectors across 8 Architecture Layers  
**Status:** **AUDITED & VERIFIED FROM SOURCE CODE**  
**Date:** July 27, 2026  

---

## 1. Top-Level Architectural Lineage Map

```
[Layer 1: Sidebar Navigation] (54 Active Items in Sidebar.tsx)
       │
       ▼
[Layer 2: React Component Viewports] (48 Dashboard Components)
       │
       ▼
[Layer 3: Express REST API Routers] (32 Endpoint Modules in server.ts / server/*)
       │
       ▼
[Layer 4: Core Business Logic & Orchestrators] (Enterprise Intelligence Core, Ledger, etc.)
       │
       ▼
[Layer 5: Persistent Database Storage] (SQLite db.json via server/db.ts)
       │
       ├──────────────────────────────────────────┐
       ▼                                          ▼
[Layer 6: Background Watchdogs]             [Layer 7: AI & Intelligence Modules]
(sync-watchdog, causal-watchdog, etc.)      (Feature Extractor, Correlation, Gemini 3.5)
       │                                          │
       └────────────────────┬─────────────────────┘
                            │
                            ▼
               [Layer 8: External Connectors]
         (YouTube API, GA4, GSC, Stripe, Cloudflare)
```

---

## 2. End-to-End Feature Relationship Dependency Chains

### Chain A: Executive Analytics & Channel Ingestion
1. **Sidebar Menu:** `CEO Dashboard` (`ceo-dashboard`)
2. **React Component:** `CeoDashboardTab.tsx`
3. **REST API Endpoints:** `GET /api/channel`, `POST /api/analyze`, `GET /api/youtube/status`
4. **Business Logic:** `server.ts` & `enterprise-intelligence-core.ts`
5. **Database Collections:** `channel`, `videos`, `sync_jobs`
6. **Active Watchdog:** `sync-watchdog.ts` (recovers stuck sync jobs every 30 seconds)
7. **AI Module:** `feature-extractor.ts` & `correlation-engine.ts`
8. **External Connectors:** YouTube Data API v3 & Google Analytics 4 (GA4)

---

### Chain B: Predictive Machine Learning & Drift Detection
1. **Sidebar Menu:** `Prediction Center` (`prediction`) & `Model Monitoring` (`monitoring`)
2. **React Components:** `PredictionCenterTab.tsx` & `MonitoringTab.tsx`
3. **REST API Endpoints:** `POST /api/predictions/predict`, `POST /api/predictions/simulate-reality`, `GET /api/logs`, `POST /api/retrain`
4. **Business Logic:** Linear/Multivariate Regression Prediction Engine & Drift Detector
5. **Database Collections:** `predictions`, `monitoringLogs`
6. **Active Watchdog:** `causal-watchdog.ts` (evaluates model prediction error drift)
7. **AI Module:** Regression Model & Feature Normalizer
8. **External Connectors:** None (Local Machine Learning Engine)

---

### Chain C: Autonomous Governance & Policy Enforcement
1. **Sidebar Menu:** `Strategic Policy` (`strategic-policy`) & `System Integration Audit` (`system-audit`)
2. **React Components:** `StrategicPolicyDashboard.tsx` & `SystemIntegrationAuditDashboard.tsx`
3. **REST API Endpoints:** `GET /api/policy/violations`, `POST /api/policy/remediate`, `GET /api/system-audit/verify`
4. **Business Logic:** Policy Compliance Engine & System Integration Verifier
5. **Database Collections:** `policies`, `audit_records`, `system_logs`
6. **Active Watchdog:** `policy-watchdog.ts` (scans active initiatives for policy violations)
7. **AI Module:** Causal Inference Engine
8. **External Connectors:** None (Internal Governance Engine)

---

### Chain D: Financial Ledger & Capital Authority
1. **Sidebar Menu:** `Capital Authority` (`revenue-capital`) & `Master Reconciliation` (`master-reconciliation`)
2. **React Components:** `RevenueCapitalAuthorityDashboard.tsx` & `RevenueCapitalMasterGovernanceReconciliationDashboard.tsx`
3. **REST API Endpoints:** `GET /api/revenue/capital/ledger`, `POST /api/reconciliation/run`
4. **Business Logic:** Double-Entry Accounting Engine & Ledger Reconciliation Core
5. **Database Collections:** `capital_ledger`, `reconciled_ledger`
6. **Active Watchdog:** `portfolio-watchdog.ts` (verifies capital budget constraints)
7. **AI Module:** Capital Allocation Optimizer
8. **External Connectors:** Stripe Enterprise Connector & Banking Ledger Gateway

---

### Chain E: Identity Gateway & OAuth Integration
1. **Sidebar Menu:** `Google Identity` (`google-identity`)
2. **React Component:** `GoogleConnectionDashboard.tsx`
3. **REST API Endpoints:** `GET /api/google/oauth-url`, `GET /api/google/callback`, `GET /api/google/status`
4. **Business Logic:** Google OAuth 2.0 PKCE Authorization Exchange Engine
5. **Database Collections:** `google_tokens`
6. **Active Watchdog:** Token Refresh Watchdog
7. **AI Module:** Identity Verification Core
8. **External Connectors:** Google Accounts OAuth 2.0 Identity Server
