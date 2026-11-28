# 271 - FAILURE PROPAGATION AUDIT REPORT

## Executive Summary
This report analyzes system resilience, failure containment, retry policies, state rollback, and audit trail generation across the platform during exception events.

---

## 1. Failure Mode & Recovery Matrix

| Failure Scenario | Detecting Module | Immediate System Action | Retry / Recovery Policy | Rollback / Audit Trail |
|------------------|------------------|-------------------------|-------------------------|------------------------|
| **FFmpeg Rendering Error** | `render-engine.ts` | Job state updated to `FAILED`, error string saved to `renderJobs`. | Retries up to 3 times before marking as unrecoverable. | Retains script; marks render job failed in audit log. |
| **YouTube Upload Interruption** | `resumable-uploader.ts` | Pauses chunked upload; captures current byte offset. | Resumes from byte offset on next attempt (up to 5 retries). | Preserves upload session URL in database. |
| **Decision Rejection (Governance Gate)** | `executive-routes.js` | Action proposal marked as `REJECTED` by CEO policy filter. | Halts execution pipeline; returns rejected status. | Writes rejection record into decision memory audit log. |
| **Scheduler Slot Miss** | `scheduler.ts` | Detects missed publish window during periodic scan. | Automatically reschedules to next optimal window. | Logs missed window alert in telemetry history. |
| **Database Write Contention** | `db.ts` | In-memory atomic state prevents corruption. | Re-attempts file sync on next event tick. | Preserves prior atomic state copy (`db.json`). |

---

## 2. Failure Isolation & System Health Protection
- **Failure Boundaries**: Failures in the background video renderer or upload worker do NOT affect the Express web server or UI responsiveness.
- **Circuit Breaker Policy**: If an external API (e.g. YouTube Data API or Gemini API) experiences continuous 5xx errors, calls are throttled with exponential backoff to protect network resources.
- **Audit Ledger Logging**: Every failure event writes an immutable audit record containing timestamp, component tag, error stack, and current state snapshot.
