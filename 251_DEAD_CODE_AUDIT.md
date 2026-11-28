# 251 - DEAD CODE AUDIT REPORT

## Executive Summary
This audit identifies unused, unreachable, and orphaned code artifacts across the backend (`/server`) and frontend (`/src`) codebases. During Sprint C6.0.10, static dependency tracing and usage analysis were executed without modifying any source files.

---

## 1. Unreferenced Server Modules & Utility Files
The following TypeScript files exist within `/server` but are never imported or invoked by any route, controller, orchestrator, or test suite:

| File Path | Description / Purpose | Risk Level |
|-----------|-----------------------|------------|
| `server/connectors/core/connector-cache.ts` | Legacy in-memory connector caching wrapper | Low |
| `server/connectors/core/retry-policy.ts` | Early retry policy handler superseded by `safeFetch` | Low |
| `server/connectors/google/google-session-manager.ts` | Obsolete session token management class | Low |
| `server/connectors/google/google-token-manager.ts` | Superseded OAuth token refresh logic | Medium |
| `server/connectors/normalization/normalization-watchdog.ts` | Standalone watchdog replaced by `entity-mapper.ts` | Low |
| `server/core/continuous-learning/confidence-growth-engine.ts` | Orphaned confidence growth algorithm | Medium |
| `server/core/executive-memory/recommendation-roi-engine.ts` | Duplicate ROI tracker replaced by executive memory engine | Medium |
| `server/core/live-operations/ceo-inbox-engine.ts` | Unlinked inbox notification queue handler | Low |
| `server/core/live-operations/continuous-learning-automation.ts` | Standalone learning automation harness | Low |
| `server/core/live-operations/event-processing-engine.ts` | Unused event consumer | Low |
| `server/core/live-operations/executive-briefing-engine.ts` | Briefing aggregator replaced by morning briefing engine | Medium |
| `server/core/live-operations/incident-management-engine.ts` | Standalone incident logger | Low |
| `server/core/live-operations/live-scheduler-engine.ts` | Legacy cron runner replaced by `/server/modules/youtube/scheduler.ts` | High |
| `server/core/live-operations/trust-score-engine.ts` | Redundant trust calculator | Medium |
| `server/core/readiness/ai-readiness-engine.ts` | Superseded readiness audit engine | Medium |
| `server/intelligence/tests/sprint-b2-validation-runner.ts` | Archived test script from Sprint B2 | Low |
| `server/modules/autonomous-experimentation/experiment-validator.ts` | Unlinked experiment schema validator | Low |
| `server/modules/executive-memory/memory-confidence-engine.ts` | Superseded by `/server/modules/memory/memory-scoring.ts` | Medium |
| `server/modules/executive-memory/memory-linking-engine.ts` | Unreferenced graph linking helper | Low |

---

## 2. Unreferenced Frontend UI Components & Utilities
The following frontend component files exist inside `/src` but are not mounted or imported in `App.tsx`, `Sidebar.tsx`, or any parent dashboard:

| Component File Path | Description | Impact |
|---------------------|-------------|--------|
| `src/components/ExecutivePilotDashboard.tsx` | Legacy pilot dashboard superseded by `ExecutiveCockpitDashboard.tsx` | Unmounted view |
| `src/utils/websocket-client.ts` | WebSockets helper superseded by Server-Sent Events (`api-stream.ts`) | Dead utility |

---

## 3. Unused Exported Functions & Types
The following exported functions and types were detected without active call sites:

1. `server/gemini.ts`: `getAiClient()` — Replaced by inline `@google/genai` instantiation in module helpers.
2. `server/modules/executive/executive-db.ts`: `saveExecutiveDecision()` — Superseded by `strategy-db.ts` implementation.
3. `server/modules/youtube/resumable-uploader.ts`: `elapsedSec()` helper export.

---

## 4. Recommendations & Remediation
- **P2 Cleanup**: Archive orphaned live-operations engines into a `/deprecated` folder or remove them in a future dedicated cleanup sprint.
- **P3 Refactoring**: Deprecate `src/utils/websocket-client.ts` and clean up `ExecutivePilotDashboard.tsx`.
