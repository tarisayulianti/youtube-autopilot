# COMPLETE_MODULE_REGISTRY.md

## Executive Overview
This document registers every module across the platform frontend, backend, core services, connectors, AI layers, and runtime utilities. Each entry outlines ownership, folder boundaries, core responsibilities, dependencies, exported APIs, and current operational status after Sprint A3 certification.

Status Legend:
* **DONE**: Fully implemented, audited, certified, and actively running.
* **IN PROGRESS**: Active implementation undergoing iterative testing.
* **PLANNED**: Scheduled for future development sprints.
* **DEPRECATED**: Superseded by newer architectural implementations.

---

## 1. Backend Core Subsystems (`/server/core/`)

### 1.1 Telemetry Bus Subsystem
* **Module Name**: `TelemetryBus`
* **Folder**: `/server/core/telemetry/`
* **Responsibility**: Centralized asynchronous event broker managing event envelopes, pub/sub topics, and 1000-item circular ring buffer.
* **Owner**: Architecture & Observability Team
* **Dependencies**: None (Zero-dependency core)
* **Exported APIs**: `TelemetryBus.getInstance()`, `publish(envelope)`, `subscribe(topic, cb)`, `replay()`
* **Current Status**: **DONE**

### 1.2 Runtime Diagnostic Engine
* **Module Name**: `RuntimeDiagnostics`
* **Folder**: `/server/core/runtime/`
* **Responsibility**: System heartbeat generation, memory diagnostics, telemetry monitor, error classification, and runtime status routes.
* **Owner**: Infrastructure Team
* **Dependencies**: `express`, `TelemetryBus`
* **Exported APIs**: `RuntimeHeartbeat`, `MemoryDiagnostics`, `TelemetryMonitor`, `classifyError()`, `/api/runtime/*`
* **Current Status**: **DONE**

### 1.3 Enterprise Global State Adapter
* **Module Name**: `EnterpriseStateAdapter`
* **Folder**: `/server/core/state/`
* **Responsibility**: Manages global normalized channel and enterprise state snapshots.
* **Owner**: Core Engineering
* **Dependencies**: `server/connectors/normalization/`
* **Exported APIs**: `getEnterpriseState()`, `updateEnterpriseState()`, `resetEnterpriseState()`
* **Current Status**: **DONE**

### 1.4 Live Operations Engine
* **Module Name**: `LiveOperations`
* **Folder**: `/server/core/live-operations/`
* **Responsibility**: Processes live telemetry events and updates active channel operational status.
* **Owner**: Real-Time Team
* **Dependencies**: `TelemetryBus`, `EnterpriseStateAdapter`
* **Exported APIs**: `EventProcessingEngine`
* **Current Status**: **DONE**

### 1.5 Reconciliation & Reliability Engine
* **Module Name**: `EnterpriseReconciliation`
* **Folder**: `/server/core/reconciliation/`, `/server/core/reliability/`
* **Responsibility**: Reconciles cross-connector data drifts and computes system SLAs.
* **Owner**: Financial & Governance Team
* **Dependencies**: `TelemetryBus`, `EnterpriseStateAdapter`
* **Exported APIs**: `ReconciliationService`, `ReliabilityReport`
* **Current Status**: **DONE**

---

## 2. Connectors Subsystem (`/server/connectors/`)

### 2.1 Google & YouTube Connector
* **Module Name**: `GoogleYouTubeConnector`
* **Folder**: `/server/connectors/google/`
* **Responsibility**: Syncs YouTube channel statistics, video metrics, subscriber counts, and CTR history.
* **Owner**: Integrations Team
* **Dependencies**: `@google/genai`, `TelemetryBus`, `Normalization`
* **Exported APIs**: `GoogleConnectorService`, `/api/connectors/google/*`
* **Current Status**: **DONE**

### 2.2 Google Analytics 4 Connector
* **Module Name**: `GA4Connector`
* **Folder**: `/server/connectors/google-analytics-4/`
* **Responsibility**: Fetches real-time web traffic, active users, and pageview stats.
* **Owner**: Analytics Team
* **Dependencies**: `TelemetryBus`, `Normalization`
* **Exported APIs**: `GA4Service`, `/api/connectors/ga4/*`
* **Current Status**: **DONE**

### 2.3 Google Search Console Connector
* **Module Name**: `GSCConnector`
* **Folder**: `/server/connectors/google-search-console/`
* **Responsibility**: Ingests organic search clicks, impressions, CTR, and search position metrics.
* **Owner**: SEO Team
* **Dependencies**: `TelemetryBus`, `Normalization`
* **Exported APIs**: `GSCService`, `/api/connectors/gsc/*`
* **Current Status**: **DONE**

### 2.4 Supabase Connector
* **Module Name**: `SupabaseConnector`
* **Folder**: `/server/connectors/supabase/`
* **Responsibility**: Tracks database throughput, active connections, and table record counts.
* **Owner**: Database Team
* **Dependencies**: `TelemetryBus`, `Normalization`
* **Exported APIs**: `SupabaseService`, `/api/connectors/supabase/*`
* **Current Status**: **DONE**

### 2.5 Stripe Financial Connector
* **Module Name**: `StripeConnector`
* **Folder**: `/server/connectors/stripe/`
* **Responsibility**: Collects MRR, subscriber churn, and revenue transaction telemetry.
* **Owner**: Revenue Team
* **Dependencies**: `TelemetryBus`, `Normalization`
* **Exported APIs**: `StripeService`, `/api/connectors/stripe/*`
* **Current Status**: **DONE**

### 2.6 GitHub CI/CD Connector
* **Module Name**: `GitHubConnector`
* **Folder**: `/server/connectors/github/`
* **Responsibility**: Ingests CI/CD workflow status, build success rates, and code watchdogs.
* **Owner**: DevOps Team
* **Dependencies**: `TelemetryBus`, `Normalization`, `GitHubWatchdog`
* **Exported APIs**: `GitHubService`, `/api/connectors/github/*`
* **Current Status**: **DONE**

### 2.7 Cloudflare CDN Connector
* **Module Name**: `CloudflareConnector`
* **Folder**: `/server/connectors/cloudflare/`
* **Responsibility**: Tracks CDN cache hit ratios, bandwidth, and edge mitigation events.
* **Owner**: Infrastructure Team
* **Dependencies**: `TelemetryBus`, `Normalization`
* **Exported APIs**: `CloudflareService`, `/api/connectors/cloudflare/*`
* **Current Status**: **DONE**

---

## 3. Autonomous Business Modules (`/server/modules/`)

### 3.1 Channel Twin Simulator
* **Module Name**: `ChannelTwinModule`
* **Folder**: `/server/modules/channel-twin/`
* **Responsibility**: Generates digital twin forecasts for channel impression curves, CTR, and views.
* **Owner**: AI & Data Science Team
* **Dependencies**: `gemini.ts`, `TelemetryBus`
* **Exported APIs**: `ChannelTwinService`, `/api/channel-twin/*`
* **Current Status**: **DONE**

### 3.2 Autonomous Executive Council
* **Module Name**: `ExecutiveCouncilModule`
* **Folder**: `/server/modules/executive-council/`
* **Responsibility**: Multi-agent executive voting and strategic proposal resolution engine.
* **Owner**: Autonomous CEO Team
* **Dependencies**: `gemini.ts`, `TelemetryBus`, `ExecutiveMemory`
* **Exported APIs**: `ExecutiveCouncilService`, `/api/executive-council/*`
* **Current Status**: **DONE**

### 3.3 Reality Validation & Forecast Drift Engine
* **Module Name**: `RealityValidationModule`
* **Folder**: `/server/modules/reality-validation/`
* **Responsibility**: Compares model forecasts with actual subscriber view metrics and flags model drift.
* **Owner**: Data Science Team
* **Dependencies**: `db.ts`, `TelemetryBus`
* **Exported APIs**: `RealityValidationService`, `/api/reality-validation/*`
* **Current Status**: **DONE**

### 3.4 Causal Intelligence Engine
* **Module Name**: `CausalIntelligenceModule`
* **Folder**: `/server/modules/causal-intelligence/`
* **Responsibility**: Evaluates causal DAG relationships between thumbnail changes, titles, and CTR gains.
* **Owner**: AI Research Team
* **Dependencies**: `TelemetryBus`, `gemini.ts`
* **Exported APIs**: `CausalIntelligenceService`
* **Current Status**: **DONE**

### 3.5 Self-Optimization Scanner
* **Module Name**: `SelfOptimizationModule`
* **Folder**: `/server/modules/self-optimization/`
* **Responsibility**: Automated audit scanner evaluating codebase efficiency and memory footprints.
* **Owner**: Architecture Team
* **Dependencies**: None
* **Exported APIs**: `SelfOptimizationService`
* **Current Status**: **DONE**

---

## 4. Client Core & Utilities (`/src/utils/`, `/src/`)

### 4.1 API Stream & Deduplication Engine
* **Module Name**: `APIStreamEngine`
* **Folder**: `/src/utils/api-stream.ts`
* **Responsibility**: In-flight Promise locking (`dedupedFetch`), TTL caching, and client event bus (`ClientEventStreamBus`).
* **Owner**: Frontend Core
* **Dependencies**: None
* **Exported APIs**: `dedupedFetch()`, `invalidateCache()`, `eventStreamBus`
* **Current Status**: **DONE**

### 4.2 Resilient WebSocket Client
* **Module Name**: `ResilientWebSocketClient`
* **Folder**: `/src/utils/websocket-client.ts`
* **Responsibility**: Automatic WebSocket connection manager with backoff reconnection, heartbeats, and topic subscribers.
* **Owner**: Frontend Core
* **Dependencies**: None
* **Exported APIs**: `ResilientWebSocketClient`, `wsClient`
* **Current Status**: **DONE**

---

## 5. UI Dashboards & Components (`/src/components/`)

| Module Name | File Path | Responsibility | Status |
|---|---|---|---|
| `OverviewTab` | `src/components/OverviewTab.tsx` | Main channel performance overview | **DONE** |
| `CeoDashboardTab` | `src/components/CeoDashboardTab.tsx` | Autonomous CEO Command Center | **DONE** |
| `ChannelTwinDashboard` | `src/components/ChannelTwinDashboard.tsx` | Twin simulation control panel | **DONE** |
| `EnterpriseConnectorCenter` | `src/components/EnterpriseConnectorCenter.tsx` | Integration management hub | **DONE** |
| `ExecutiveCouncilDashboard` | `src/components/ExecutiveCouncilDashboard.tsx` | Multi-agent council voting UI | **DONE** |
| `CausalIntelligenceDashboard` | `src/components/CausalIntelligenceDashboard.tsx` | Causal DAG visualizer | **DONE** |
| `RealityValidationDashboard` | `src/components/RealityValidationDashboard.tsx` | Forecast vs actual drift UI | **DONE** |
| `HistoricalIntelligenceDashboard` | `src/components/HistoricalIntelligenceDashboard.tsx` | Multi-month trend analysis | **DONE** |
| `ExecutiveGovernanceAuditDashboard` | `src/components/ExecutiveGovernanceAuditDashboard.tsx` | Stress test & audit UI | **DONE** |
| `AudienceTab` | `src/components/AudienceTab.tsx` | Audience demographics & traffic | **DONE** |
| `StrategicPortfolioDashboard` | `src/components/StrategicPortfolioDashboard.tsx` | Strategic KPI portfolio | **DONE** |
| `SystemIntegrationAuditDashboard` | `src/components/SystemIntegrationAuditDashboard.tsx` | System health breakdown | **DONE** |
