# SYSTEM_INDEX.md

## Executive Overview
This document serves as the **Master System Index** and entry point for all platform engineering documentation, observability reports, enterprise specifications, core source modules, and frontend components.

---

## 1. Master Architecture Documents (`docs/architecture/`)
* [SYSTEM_MASTER_BLUEPRINT.md](./SYSTEM_MASTER_BLUEPRINT.md) — Platform topology, layer architectures, security & deployment models.
* [COMPLETE_MODULE_REGISTRY.md](./COMPLETE_MODULE_REGISTRY.md) — Comprehensive registry of all 50+ modules across server, core, connectors, and client.
* [COMPLETE_DATA_FLOW.md](./COMPLETE_DATA_FLOW.md) — End-to-end data flow diagrams for OAuth, connectors, AI predictions, real-time streams, and deduplication.
* [DEPENDENCY_GRAPH.md](./DEPENDENCY_GRAPH.md) — Complete layer dependency matrix, DAG validation, and static code audit results.
* [PROJECT_STATUS.md](./PROJECT_STATUS.md) — Execution status tracking post-Sprint A3, completion percentages, and technical debt audit.
* [ROADMAP_V2.md](./ROADMAP_V2.md) — Master roadmap for upcoming Sprints A4 through A7 and enterprise horizons B through D.
* [ARCHITECTURE_DECISIONS.md](./ARCHITECTURE_DECISIONS.md) — Architectural Decision Records (ADRs 001 through 007).
* [MASTER_ARCHITECTURE_CERTIFICATION.md](./MASTER_ARCHITECTURE_CERTIFICATION.md) — Final master certification confirming alignment with implemented codebase.

---

## 2. Observability & Diagnostics Reports (`docs/observability/`)
* [16_SYSTEM_HEALTH.md](../observability/16_SYSTEM_HEALTH.md) — Overall system health baselines.
* [17_RUNTIME_METRICS.md](../observability/17_RUNTIME_METRICS.md) — CPU, heap, event loop lag metrics.
* [18_EVENTBUS_MONITORING.md](../observability/18_EVENTBUS_MONITORING.md) — TelemetryBus throughput and queue depth benchmarks.
* [19_CONNECTOR_HEALTH.md](../observability/19_CONNECTOR_HEALTH.md) — Connector latency and pass/fail ratios.
* [20_AI_ENGINE_HEALTH.md](../observability/20_AI_ENGINE_HEALTH.md) — Gemini model response times and token benchmarks.
* [21_MEMORY_STATE.md](../observability/21_MEMORY_STATE.md) — Memory ring buffer footprint analysis.
* [22_RUNTIME_DEPENDENCIES.md](../observability/22_RUNTIME_DEPENDENCIES.md) — Package dependency vulnerability audit.
* [23_ERROR_CLASSIFICATION.md](../observability/23_ERROR_CLASSIFICATION.md) — Standardized domain error taxonomy.
* [24_ALERTING.md](../observability/24_ALERTING.md) — Watchdog threshold breach alerting rules.
* [25_OBSERVABILITY_CERTIFICATION.md](../observability/25_OBSERVABILITY_CERTIFICATION.md) — Phase 2 observability sign-off.
* [31_DUPLICATE_REQUEST_ROOTCAUSE.md](../observability/31_DUPLICATE_REQUEST_ROOTCAUSE.md) — Root cause analysis & resolution for duplicate API requests.
* [32_EVENT_STREAM_ARCHITECTURE.md](../observability/32_EVENT_STREAM_ARCHITECTURE.md) — Event streaming architecture and listener lifecycle rules.
* [33_CHART_DIMENSION_CERTIFICATION.md](../observability/33_CHART_DIMENSION_CERTIFICATION.md) — Recharts zero-dimension floor certification.
* [34_WEBSOCKET_CERTIFICATION.md](../observability/34_WEBSOCKET_CERTIFICATION.md) — Resilient WebSocket backoff and heartbeat certification.
* [35_SPRINT_A3_CERTIFICATION.md](../observability/35_SPRINT_A3_CERTIFICATION.md) — Sprint A3 final completion certification.

---

## 3. Enterprise Specifications (`docs/enterprise/`)
* [AI_CEO_ENTERPRISE_BLUEPRINT_V2.md](../enterprise/AI_CEO_ENTERPRISE_BLUEPRINT_V2.md) — Master Autonomous CEO specification.
* [CONNECTOR_FRAMEWORK_SPEC.md](../enterprise/CONNECTOR_FRAMEWORK_SPEC.md) — Integration framework design principles.
* [DATA_NORMALIZATION_SPEC.md](../enterprise/DATA_NORMALIZATION_SPEC.md) — Universal entity normalization contract.
* [ENGINEERING_DECISIONS.md](../enterprise/ENGINEERING_DECISIONS.md) — Phase 1 engineering decisions.
* [ENTERPRISE_STATE_SPEC.md](../enterprise/ENTERPRISE_STATE_SPEC.md) — Enterprise state adapter mechanics.
* [PROJECT_CONSTITUTION.md](../enterprise/PROJECT_CONSTITUTION.md) — Non-destructive development constitution.
* [TELEMETRY_BUS_SPEC.md](../enterprise/TELEMETRY_BUS_SPEC.md) — Asynchronous event bus specification.

---

## 4. Key Source Code Modules & Entry Points

### 4.1 Server & Core Infrastructure
* `/server.ts` — Main Express server entry point.
* `/server/security.ts` — CSP security headers and prototype pollution sanitizer.
* `/server/gemini.ts` — Lazy-initialized Gemini 3.5/3.6 AI integration service.
* `/server/core/telemetry/telemetry-bus.ts` — Central TelemetryBus event broker singleton.
* `/server/core/runtime/heartbeat.ts` — System heartbeat monitor.
* `/server/core/runtime/memory-diagnostics.ts` — Memory diagnostics & heap monitor.
* `/server/core/state/state-adapter.ts` — Enterprise global state adapter.

### 4.2 Client Streaming Utilities & UI Entry Points
* `/src/utils/api-stream.ts` — `dedupedFetch` engine and `ClientEventStreamBus`.
* `/src/utils/websocket-client.ts` — `ResilientWebSocketClient` engine.
* `/src/App.tsx` — Main application component and state coordinator.
* `/src/components/OverviewTab.tsx` — Channel performance overview dashboard.
* `/src/components/CeoDashboardTab.tsx` — Autonomous CEO command center dashboard.
* `/src/components/ChannelTwinDashboard.tsx` — Channel twin simulation dashboard.
* `/src/components/EnterpriseConnectorCenter.tsx` — Connector management dashboard.
* `/src/components/ExecutiveCouncilDashboard.tsx` — Multi-agent council voting dashboard.
