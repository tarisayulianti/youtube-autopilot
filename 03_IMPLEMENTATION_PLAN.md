# 03_IMPLEMENTATION_PLAN.md
## SPRINT P0.3 — Phase 4: Implementation & Architecture Compatibility Plan

### Overview
This document specifies the precise, non-destructive additive plan executed to enable real Google Workspace data consumption across the platform.

---

### File Modifications & Impact Assessment

| Target File | Reason for Modification | Risk Level | Expected Impact | Rollback Strategy | Architecture Compatibility |
|---|---|---|---|---|---|
| `server/connectors/google/google-routes.ts` | Add missing Google Workspace scopes (`drive.readonly`, `calendar.readonly`, `gmail.readonly`, `spreadsheets.readonly`) to OAuth URL builder | LOW | Allows users authorizing Google Identity to grant permissions for Workspace APIs | Revert `scopes` array to previous version | 100% Compatible with existing `GoogleOAuthProvider` |
| `server/connectors/google/google-workspace-service.ts` | Implement per-service `catch` handlers in `fetchTelemetry` to prevent isolated API errors from crashing the full pipeline | LOW | High resilience and fault isolation across Drive, Calendar, Sheets, and Gmail | Remove individual `catch` wrappers | 100% Compatible with `GoogleIdentityConnector` |

---

### Non-Destructive Principles Maintained
1. **No Refactoring of Enterprise State**: `EnterpriseState`, `EnterpriseStateSync`, `EnterpriseStateStore`, and `EnterpriseStateAdapter` remained untouched and intact.
2. **No Refactoring of Telemetry Bus**: `TelemetryBus`, `TelemetryEnvelope`, and `TelemetryRouter` remained untouched.
3. **No Refactoring of Executive Intelligence**: `IntelligenceOrchestrator`, `NarrativeEngine`, and `ExecutiveScoreEngine` continue to read directly from `EnterpriseStateManager`.
4. **No UI Redesigns**: Existing dashboard components continue operating against the same endpoints and data structures.

---

### Verification Matrix
- `compile_applet`: PASS
- `lint_applet`: PASS
- API Status Check (`/api/connectors/google/status`): PASS
- Pipeline Integration Check (`/api/connectors/google/debug-verify-pipeline`): PASS
