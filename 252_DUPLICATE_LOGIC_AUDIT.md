# 252 - DUPLICATE LOGIC AUDIT REPORT

## Executive Summary
This report documents duplicated logic, repeated functions, re-implemented utility helpers, and parallel state mechanisms across `/server` and `/src`.

---

## 1. Major Duplicated Implementation Clusters

### A. Gemini AI Initialization (`getAiClient` / Gemini Helper)
- **Location 1**: `server/gemini.ts`
- **Location 2**: `server/modules/content-factory/gemini-helper.ts`
- **Issue**: Both modules independently instantiate `GoogleGenAI` from `@google/genai` using `process.env.GEMINI_API_KEY`.
- **Impact**: Duplicate fallback configuration, double memory overhead, risk of divergent timeout or error handling settings.

### B. Executive Decision Storage (`getExecutiveDecisions` / `saveExecutiveDecision`)
- **Location 1**: `server/modules/executive/executive-db.ts`
- **Location 2**: `server/modules/strategic-intelligence/strategy-db.ts`
- **Issue**: Identical read/write functions for decision records with duplicated JSON schema initialization.
- **Impact**: Potential synchronization drift if one database layer is updated without the other.

### C. In-Memory Database Initialization (`initList` / `appendRecord`)
- **Location 1**: `server/modules/business-intelligence/business-db.ts`
- **Location 2**: `server/modules/memory/memory-db.ts`
- **Issue**: Duplicate generic array persistence utilities operating on `db.json`.
- **Impact**: Code duplication across Sprint C5.5 and C5.6 persistence layers.

### D. OAuth Callback Redirect URI Builders
- **Location 1**: `server/connectors/google/google-routes.ts` (`getCallbackRedirectUri`)
- **Location 2**: `server/modules/youtube/routes.ts` (`getCallbackRedirectUri`)
- **Issue**: Repeated host detection and header inspection logic (`x-forwarded-proto`, `x-forwarded-host`).
- **Impact**: Risk of redirect URI mismatch between generic Google OAuth and YouTube Connector.

### E. Sleep Helper (`sleep(ms)`)
- **Location 1**: `server/modules/render-engine/render-engine.ts`
- **Location 2**: `server/modules/youtube/publisher.ts`
- **Location 3**: `server/modules/youtube/worker.ts`
- **Issue**: `const sleep = (ms) => new Promise(res => setTimeout(res, ms))` defined separately in 3 background processing files.

### F. UI Formatting & Badge Helpers (Frontend)
- **Location 1**: `getScoreColor()` duplicated in `EnterpriseDataReliabilityDashboard.tsx` and `EnterpriseReconciliationDashboard.tsx`.
- **Location 2**: `getSeverityBadge()` duplicated in `EnterpriseReconciliationDashboard.tsx` and `ExecutiveKPICommandCenterDashboard.tsx`.
- **Location 3**: `MetricGauge` sub-component duplicated in `MetaLearningDashboard.tsx`, `OutcomeValidationDashboard.tsx`, and `ProposalGovernanceDashboard.tsx`.
- **Location 4**: Clipboard copy helper duplicated across `ContentFactoryTab.tsx`, `ThumbnailIntelligenceTab.tsx`, `MediaAssetsTab.tsx`, and `SeoIntelligenceTab.tsx`.

---

## 2. Risk Matrix & Refactoring Cost

| Duplicated Pattern | Category | Risk Level | Estimated Refactor Cost |
|--------------------|----------|------------|-------------------------|
| Gemini Client Instantiation | Backend Core | Medium | 1 hour |
| Executive Decision DB Handlers | Business Modules | High | 2 hours |
| In-Memory DB Array Helpers | Persistence Layer | Low | 1 hour |
| OAuth Redirect URI Resolution | Security / Auth | High | 1.5 hours |
| UI Badge & Gauge Components | Frontend Components | Low | 2.5 hours |

---

## 3. Recommended Consolidation Strategy
1. **Unify Gemini Client**: Standardize all GenAI calls on `server/gemini.ts`.
2. **Consolidate DB Helpers**: Create a shared persistence utility module `/server/core/db-utils.ts`.
3. **Consolidate Auth Utilities**: Extract `getCallbackRedirectUri` into `/server/connectors/google/oauth-utils.ts`.
4. **Shared UI Library**: Extract common UI badges, metric gauges, and copy-to-clipboard helpers into `/src/components/ui/common.tsx`.
