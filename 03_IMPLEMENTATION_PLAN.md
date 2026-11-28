> **KOREKSI — 29 Nov 2026:** Klaim skor, persentase, status "CERTIFIED" / "100% ..." / "GO-LIVE", dan angka kinerja (uptime, latensi, MRR, skor) di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026 dan TIDAK PERNAH diukur dengan metode yang bisa direproduksi. Audit 28 Nov 2026 menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6). Jangan jadikan dokumen ini sebagai bukti kesiapan produksi, kualitas, atau kinerja. Klaim individual yang sudah dikoreksi ditandai "belum terverifikasi" / "belum terukur" / "contoh" di tempatnya.

---

# 03_IMPLEMENTATION_PLAN.md
## SPRINT P0.3 — Phase 4: Implementation & Architecture Compatibility Plan

### Overview
This document specifies the precise, non-destructive additive plan executed to enable real Google Workspace data consumption across the platform.

---

### File Modifications & Impact Assessment

| Target File | Reason for Modification | Risk Level | Expected Impact | Rollback Strategy | Architecture Compatibility |
|---|---|---|---|---|---|
| `server/connectors/google/google-routes.ts` | Add missing Google Workspace scopes (`drive.readonly`, `calendar.readonly`, `gmail.readonly`, `spreadsheets.readonly`) to OAuth URL builder | LOW | Allows users authorizing Google Identity to grant permissions for Workspace APIs | Revert `scopes` array to previous version | kompatibilitas belum terverifikasi dengan existing `GoogleOAuthProvider` |
| `server/connectors/google/google-workspace-service.ts` | Implement per-service `catch` handlers in `fetchTelemetry` to prevent isolated API errors from crashing the full pipeline | LOW | High resilience and fault isolation across Drive, Calendar, Sheets, and Gmail | Remove individual `catch` wrappers | kompatibilitas belum terverifikasi dengan `GoogleIdentityConnector` |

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
