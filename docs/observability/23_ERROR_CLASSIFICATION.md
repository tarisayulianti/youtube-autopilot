# 23_ERROR_CLASSIFICATION.md
## Enterprise Error Classification Taxonomy & Analysis

---

### Executive Summary
The Error Classification Engine (`server/core/runtime/error-classifier.ts`) categorizes system errors across 10 defined domains. This categorization enables automated root-cause analysis, error pattern tracking, and targeted alert generation.

---

### 10-Domain Error Classification Matrix

| Error Domain | Scope & Characteristics | Automatic Detection Rules | Resolution Strategy |
|---|---|---|---|
| **OAuth** | Access token expiry, refresh failures, invalid client secrets | Keywords: `oauth`, `token`, `auth`, `credential` | Auto-trigger OAuth refresh token flow |
| **API** | HTTP 4xx/5xx responses, endpoint routing failures | Keywords: `api`, `http`, `500`, `404` | Retry with exponential backoff |
| **Telemetry** | TelemetryBus event ingestion or processing errors | Keywords: `telemetry`, `eventbus`, `ingest` | Flush corrupt payload, retain queue buffer |
| **Validation** | Schema mismatch, missing required fields | Keywords: `validation`, `schema`, `invalid` | Log invalid payload, pass default baseline |
| **Network** | Connection timeout, DNS resolution failure, socket reset | Keywords: `network`, `fetch`, `econnrefused`, `socket` | Transient retry loop (3x) |
| **AI** | Gemini API rate limit, safety blocks, response parsing errors | Keywords: `ai`, `gemini`, `prompt`, `model` | Fall back to rule-based decision logic |
| **Database** | DB lock contention, schema query error | Keywords: `db`, `database`, `sql`, `sqlite` | Re-open connection pool |
| **Filesystem** | ENOENT, permission denied, disk write failure | Keywords: `file`, `enoent`, `path` | Fallback to in-memory transient storage |
| **Runtime** | Unhandled TypeError, RangeError, null reference | Keywords: `typeerror`, `rangeerror`, `runtime` | Isolated try/catch recovery |
| **Unknown** | Unclassified edge case exceptions | Default fallback category | Log full stack trace for developer audit |

---

### Error Statistics Reporting
`GET /api/runtime/errors` returns total error counts, resolution rates, domain breakdowns, and the 20 most recent error records.
