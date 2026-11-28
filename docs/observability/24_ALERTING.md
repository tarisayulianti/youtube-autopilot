# 24_ALERTING.md
## Enterprise Alert Engine & Incident Management Rules

---

### Executive Summary
The Alert Engine (`server/core/runtime/alert-engine.ts`) continuously evaluates system metrics against critical thresholds to generate categorized system alerts across 3 severity levels (`warning`, `critical`, `fatal`).

---

### Pre-Defined Alert Rules & Triggers

| Alert Rule ID | Subsystem | Severity | Metric / Condition Trigger | Automated Resolution Action |
|---|---|---|---|---|
| `ALT_CONN_OFFLINE` | Connectors | Critical | Connector status = `error` or `disconnected` | Trigger automatic reconnect / sync loop |
| `ALT_OAUTH_EXPIRING` | Infrastructure | Warning | Token expiry < 1 hour | Auto-trigger refresh token rotation |
| `ALT_QUEUE_OVERFLOW` | Telemetry | Critical | Telemetry queue depth > 500 events | Drain queue, log dropped event summary |
| `ALT_MEMORY_LEAK` | Memory Layer | Fatal | Heap utilization > 85% for > 2 mins | Clear in-memory caches, force GC |
| `ALT_HIGH_LATENCY` | REST API | Warning | Global average API latency > 1,000 ms | Scale concurrency, enable response cache |
| `ALT_AI_TIMEOUT` | AI Engines | Critical | Gemini call timeout > 15,000 ms | Fall back to rule-based decision model |
| `ALT_TELEMETRY_FAIL` | Telemetry | Critical | Validation failure rate > 10% | Filter corrupt event schema sources |
| `ALT_PREDICTION_FAIL` | AI Engines | Warning | Model prediction variance > 50% | Re-calibrate model baseline parameters |

---

### Alert Lifecycle
1. **Triggering**: System metric breaches threshold -> Alert record created with active state.
2. **Deduplication**: Duplicate alerts for the same rule/subsystem update timestamp rather than flooding logs.
3. **Resolution**: When subsystem recovers or manual resolution endpoint is called, alert marks as `resolved` with resolution timestamp.
4. **Monitoring Endpoint**: `GET /api/runtime/alerts`.
