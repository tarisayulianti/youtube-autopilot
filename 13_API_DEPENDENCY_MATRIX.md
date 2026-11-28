# 13_API_DEPENDENCY_MATRIX.md
## SPRINT A1 — Complete API Dependency & Runtime Matrix

---

### Executive Summary
This document provides the complete runtime dependency matrix for all REST API endpoints served by the Express backend (`/api/*`). Every endpoint is mapped with its caller component, polling strategy, trigger event, caching layer, refresh policy, fallback mechanism, retry policy, and operational dependencies.

---

### Complete REST API Endpoint Dependency Matrix

| Endpoint | Caller Component | Polling Strategy | Trigger Event | Cache Layer | Refresh Policy | Fallback Strategy | Retry Policy | Dependencies |
|---|---|---|---|---|---|---|---|---|
| `GET /api/connectors/google/status` | `GoogleConnectionDashboard`, `Header` | Debounced (30s) | Mount & OAuth completion | Memory Cache | On cache miss or TTL exp (30s) | Default disconnected status | 3x exponential backoff | `GoogleAuthService` |
| `POST /api/connectors/google/refresh` | `GoogleConnectionDashboard` | None (Manual) | Refresh button click | In-memory token store | Instant token rotation | Retain active cached token | 2x retry on 500 | `GoogleOAuth2Client` |
| `POST /api/connectors/google/disconnect` | `GoogleConnectionDashboard` | None (Manual) | Disconnect confirmation | Cache purge | Immediate cache clear | Fallback to offline mock mode | 1x retry | `GoogleConnector` |
| `GET /api/connectors/status` | `EnterpriseConnectorCenter` | Interval (30s) | Dashboard view active | Express memory cache | On 30s tick or manual sync | Last known connector state | 3x with jitter | `ConnectorRegistry` |
| `POST /api/connectors/:id/sync` | `EnterpriseConnectorCenter` | None (Manual) | Connector Sync click | Cache update | Synchronous store refresh | Offline fallback state | 2x retry | Enterprise SDKs |
| `GET /api/intelligence/summary` | `AutonomousCEODashboard`, `CeoDashboardTab` | Passive event sub | State store mutation | System Memory | On state change event | Baseline static indicators | 3x retry | `IntelligenceOrchestrator` |
| `GET /api/intelligence/report` | `ExecutiveIntelligenceDashboard` | On Demand | Component mount | In-Memory TTL (60s) | On demand or TTL expiration | Prior cached report | 2x retry | `ExecutiveIntelligenceEngine` |
| `GET /api/reconciliation/report` | `EnterpriseReconciliationDashboard` | On Demand | Component mount | Memory Cache | On tab focus | Empty baseline report | 3x retry | `ReconciliationEngine` |
| `GET /api/reliability/report` | `EnterpriseDataReliabilityDashboard` | On Demand | Component mount | Memory Cache | On tab focus | Health score 100% | 3x retry | `ReliabilityEngine` |
| `GET /api/executive-memory/report` | `ExecutiveMemoryDashboard` | On Demand | Component mount | Memory Cache | On demand | Empty memory ledger | 2x retry | `ExecutiveMemoryEngine` |
| `GET /api/history/report` | `HistoricalIntelligenceDashboard` | On Demand | Component mount | Memory Cache | On demand | Baseline history snapshot | 2x retry | `HistoryEngine` |
| `GET /api/telemetry/events` | `SystemIntegrationAuditDashboard` | Debounced (10s) | Audit tab active | Ring Buffer (1000 items) | FIFO append | Last 100 logged events | 3x retry | `TelemetryBus` |
| `GET /api/state/` | Global Application State | Passive event sub | App initialization | In-Memory `EnterpriseState` | On mutation | Initial state blueprint | 3x retry | `EnterpriseStateStore` |
| `GET /api/ceo-readiness/report` | `CeoReadinessDashboard` | On Demand | Tab navigation | Memory Cache | On demand | Default readiness 85/100 | 2x retry | `CeoReadinessEngine` |
| `GET /api/revenue-readiness/report` | `RevenueGovernanceReadinessDashboard` | On Demand | Tab navigation | Memory Cache | On demand | Default governance score | 2x retry | `RevenueReadinessEngine` |
| `GET /api/channel-twin/profile` | `ChannelTwinDashboard` | On Demand | Tab navigation | Memory Cache | On demand | Default channel profile | 2x retry | `ChannelTwinEngine` |

---

### Endpoint Policy Matrix Summary

1. **Polling Policy**: Continuous polling is strictly capped at 30-second intervals for status indicators and disabled for inactive tabs.
2. **Caching Strategy**: Shared in-memory `ConnectorCache` and `EnterpriseStateStore` prevent duplicate round-trips for concurrent component reads.
3. **Fault Isolation & Retries**: All endpoints implement standard 2x–3x exponential backoff retry policies wrapped in safe error handlers.
