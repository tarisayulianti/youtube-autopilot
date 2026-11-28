# 19_CONNECTOR_HEALTH.md
## Enterprise Connector Health & Token Expiration Monitoring

---

### Executive Summary
This document specifies the health monitoring, token expiration tracking, sync duration, and record throughput metrics for all registered enterprise connectors in `ConnectorRegistry`.

---

### Connector Health Metrics Matrix

| Connector Name | ID | Protocol | Sync Cadence | OAuth Expiration Tracking | Health Score Formula |
|---|---|---|---|---|---|
| **Google Workspace** | `google-workspace` | OAuth2 / REST | 30 minutes | Tracked via Refresh Token expiry | `100 - (20 * Errors) + (Success Boost)` |
| **YouTube Data API** | `youtube` | OAuth2 / Data API | 30 minutes | Tracked via OAuth Refresh Token | `100 - (20 * Errors)` |
| **Google Analytics 4** | `ga4` | REST / Data API | 30 minutes | Service Account Key | Based on API status code |
| **Google Search Console** | `gsc` | REST / Search API | 30 minutes | Service Account Key | Based on API status code |
| **GitHub Connector** | `github` | REST / Octokit | 30 minutes | Personal Access Token | Based on rate limit headers |
| **Cloudflare Intelligence** | `cloudflare` | REST | 30 minutes | API Token | Based on API status code |
| **Stripe Revenue** | `stripe` | REST / SDK | 30 minutes | Secret API Key | Based on response latency |
| **Supabase Bridge** | `supabase` | REST / PostgREST | 30 minutes | Anon / Service Key | Based on query response time |

---

### Key Health Reporting Fields
Each connector continuously reports:
- `lastSync`: ISO timestamp of the last completed synchronization cycle.
- `nextSync`: ISO timestamp of the upcoming scheduled sync.
- `durationMs`: Execution time of the sync cycle in milliseconds.
- `recordsFetched`: Number of records or entities ingested during the sync.
- `retryCount`: Consecutive failed attempts prior to successful recovery.
- `oauthExpiration`: Token expiration date/time (where applicable).
- `healthScore`: Composite 0–100 health score.

---

### API Endpoint
`GET /api/runtime/connectors` returns the live connector overview.
