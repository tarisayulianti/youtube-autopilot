# 16_SYSTEM_HEALTH.md
## Enterprise Runtime System Health Architecture

---

### Executive Summary
This document defines the subsystem health architecture and live diagnostic registry for all 15 enterprise core modules. The runtime health registry provides real-time visibility into operational status, uptime, execution latency, error counts, warning indicators, and heartbeat intervals.

---

### Monitored Core Subsystems (15 Domains)

| Subsystem ID | Subsystem Name | Category | Primary Telemetry Source | Health Thresholds |
|---|---|---|---|---|
| `google-connector` | Google Workspace Connector | Connector | `GoogleConnector` sync status | Health score > 80% |
| `youtube-connector` | YouTube Data Connector | Connector | YouTube Data API v3 connector | Error count < 3 |
| `telemetry-bus` | Enterprise Telemetry Bus | Core | `TelemetryBus` queue observer | Queue depth < 500 events |
| `enterprise-state` | Enterprise State Engine | Core | `EnterpriseStateStore` merge engine | Merge duration < 50ms |
| `ai-engines` | AI Intelligence Engine | Engine | `@google/genai` SDK monitor | Success rate > 95% |
| `scheduler` | Background Task Scheduler | Infrastructure | Node timer loop | Delay < 100ms |
| `watchdogs` | Subsystem Watchdogs Engine | Core | Watchdog execution registry | Active count = 100% |
| `oauth-manager` | OAuth & Token Lifecycle | Infrastructure | OAuth token refresh engine | Expiration > 1 hour |
| `database-bridge` | Database Storage Layer | Infrastructure | In-Memory SQLite / DB bridge | Latency < 20ms |
| `cache-layer` | Cache Subsystem | Infrastructure | In-Memory Connector Cache | Hit ratio > 80% |
| `rest-api` | REST API Gateway | Core | Express router metrics collector | Error count < 50 |
| `websocket-streamer` | WebSocket Streamer | Infrastructure | Live socket connection manager | Active connections |
| `prediction-engine` | Prediction Engine | Engine | ML/Statistical model runner | Latency < 500ms |
| `recommendation-engine` | Recommendation Engine | Engine | Decision synthesis loop | Latency < 500ms |
| `memory-layer` | Executive Memory Layer | Core | `ExecutiveMemory` ledger | Heap utilization < 85% |

---

### Subsystem Health State Lifecycle
1. **HEALTHY**: Subsystem operating within nominal SLA thresholds (100% functionality).
2. **DEGRADED**: Minor warnings or transient error rates detected (< 5% error rate). Automatic recovery active.
3. **CRITICAL**: Error rate exceeds 15% or latency exceeds 2000ms. Immediate alert triggered.
4. **OFFLINE**: Unresponsive subsystem or connection dropped. Watchdog recovery initiated.
