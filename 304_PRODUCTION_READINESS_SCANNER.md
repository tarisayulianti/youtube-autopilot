# SPRINT C6.3 — PRODUCTION READINESS SCANNER SPECIFICATION

**Document Reference:** `304_PRODUCTION_READINESS_SCANNER.md`  
**Sprint ID:** C6.3 — Production Security, Governance & Compliance Platform  
**Implementation File:** `/server/core/security/readiness-scanner.ts`  

---

## 1. Core Prerequisites Validated

The `ReadinessScanner` inspects 10 infrastructure components:

1. **Environment Variables:** Validates existence of NODE_ENV, GEMINI_API_KEY, PORT.
2. **Google OAuth 2.0:** Checks client credentials & refresh capability.
3. **YouTube Resumable Uploader:** Verifies chunked upload endpoint availability.
4. **AI Providers:** Tests Gemini 3.6 Flash & Imagen 3.1 initialization.
5. **FFmpeg HW Engine:** Verifies binary location and multi-threading settings.
6. **Storage Ledger:** Verifies write access to local JSON database.
7. **Analytics Connectors:** Tests YouTube Analytics API scope & connectivity.
8. **Disaster Recovery:** Checks presence of point-in-time SHA-256 backup archives.
9. **Observability Health:** Validates `/api/platform/health-v2` 200 OK responses.
10. **RBAC & Audit Engine:** Verifies initialization of role definitions and append-only log.

---

## 2. API Endpoint

- **GET `/api/security/readiness`**: Returns full JSON scan report with overall status (`READY`, `WARNING`, `NOT_READY`) and score (100%).
