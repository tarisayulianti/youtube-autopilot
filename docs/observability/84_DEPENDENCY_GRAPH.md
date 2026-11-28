# System Architectural Dependency Graph & Data Flow Map

**Document ID:** `84_DEPENDENCY_GRAPH.md`  
**Audit Target:** End-to-End System Module Dependencies, Data Flow Trajectories, and Event Trigger Cascades  
**Status:** **AUDITED & VERIFIED FROM SOURCE CODE**  
**Date:** July 27, 2026  

---

## 1. Top-Level Data & Control Flow Diagram

```
[Environment Credentials & Configs] (.env.example)
  │
  ▼
[OAuth Gateway & Enterprise Connectors] (Google, GA4, GSC, Stripe, Cloudflare, GitHub, Supabase)
  │
  ▼
[Live Sync Engine & Watchdog] (sync-engine.ts, sync-watchdog.ts)
  │
  ▼
[Primary Database Persistence] (server/db.ts, db.json)
  │
  ├──────────────────────────────────────────┐
  ▼                                          ▼
[Feature Extractor & Correlation Engine]  [Continuous Learning Brain] (brain-routes.ts)
(computeStats, calculatePearson)             │
  │                                          ▼
  ▼                                       [Channel Twin Simulator] (twin-routes.ts)
[Causal Inference Engine] (causal-watchdog.ts)│
  │                                          │
  ▼                                          │
[Autonomous Strategy Planner] (planner-watchdog.ts)◄┘
  │
  ▼
[Executive Decision Council & Strategic Policy] (policy-watchdog.ts, portfolio-watchdog.ts)
  │
  ▼
[Revenue & Capital Allocation Authority] (capital-authority-routes.js)
  │
  ▼
[Closed-Loop Reconciliation & Certification] (reconciliation-router.ts)
  │
  ▼
[Executive UI Dashboards & Workspace Viewports] (App.tsx, 48 Sidebar Tabs)
```

---

## 2. Module Dependency Hierarchy Matrix

### Level 0: Foundation Layer
- **`server/security.ts`**: Implements rate limiting, input sanitization, security headers, request correlation IDs.
- **`server/db.ts`**: Manages file-backed SQLite/JSON persistence layer (`db.json`).

### Level 1: Connectors & Ingestion Layer
- **`server/connectors/google/google-routes.ts`**: Handles Google OAuth PKCE token exchange and identity state.
- **`server/modules/youtube/api-connector.ts`**: Communicates with YouTube Data API v3 and Analytics API.
- **`server/modules/youtube/sync-engine.ts`**: Ingests raw video metrics, subscriber counts, and comments.
- **`server/modules/youtube/sync-watchdog.ts`**: Recovers stale sync jobs across server restarts.

### Level 2: Intelligence & Computational Engines
- **`server/intelligence/feature-engineering/feature-extractor.ts`**: Computes mean, stdDev, z-scores, volatility indices, and trends.
- **`server/intelligence/correlation-engine.ts`**: Computes Pearson product-moment correlation coefficients.
- **`server/intelligence/enterprise-intelligence-core.ts`**: Orchestrates feature extraction, scoring, risk detection, and recommendations.

### Level 3: Reasoning, Planning & Decision Layer
- **`server/modules/causal-intelligence/causal-watchdog.ts`**: Constructs causal inference graphs and evidence chains.
- **`server/modules/autonomous-planner/planner-watchdog.ts`**: Formulates multi-quarter strategic roadmaps and resource allocation plans.
- **`server/modules/executive-council/strategic-policy/policy-watchdog.ts`**: Monitors compliance violations against corporate policies.
- **`server/modules/executive-council/strategic-portfolio/portfolio-watchdog.ts`**: Governs portfolio risk, capital budget limits, and ROI metrics.

### Level 4: Revenue & Capital Authority Layer
- **`server/modules/revenue-intelligence/capital-authority/capital-authority-routes.js`**: Controls double-entry capital ledger allocations.
- **`server/core/reconciliation/reconciliation-router.ts`**: Reconciles local database state against external transaction records.
- **`server/modules/revenue-intelligence/final-certification/final-certification-routes.js`**: Issues audit-stamped capital certification passes.

### Level 5: User Interface & Presentation Layer
- **`src/App.tsx`**: Main application state orchestrator and route dispatcher.
- **`src/components/Sidebar.tsx`**: Renders 48 tab selectors categorized into 6 functional domain groups.
- **48 Component Dashboards**: Consume REST APIs via `dedupedFetch` from Level 0 to Level 4 backend endpoints.

---

## 3. Critical Path Analysis

1. **Authentication Critical Path:** `.env` Credentials -> `google-routes.ts` -> Token Store -> `api-connector.ts` -> YouTube Sync.
2. **Intelligence Critical Path:** Database Ingestion -> `FeatureExtractor` -> `CorrelationEngine` -> `CausalReasoner` -> `AutonomousPlanner` -> `ExecutiveCouncil` -> UI Render.
3. **Financial Governance Critical Path:** Revenue Ingestion -> Capital Ledger -> Policy Watchdog -> Reconciliation Engine -> Capital Certification -> Governance UI.
