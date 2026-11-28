# MODULE_REGISTRY.md
## Enterprise Autonomous Intelligence Platform — Module Registry

---

### Overview
This document inventories every system module across the Enterprise Autonomous Intelligence Platform. Each entry defines the module's directory, ownership, data interfaces, event subscriptions, implementation status, and technical debt.

---

### Core & Infrastructure Modules

#### 1. Express Application Server
- **Module Name**: `ExpressServer`
- **Directory**: `/server.ts`
- **Purpose**: Server entry point, mounts API routes, Vite middleware, static assets, and listens on port 3000.
- **Owner**: Backend Core Team
- **Dependencies**: Express, Vite, `google-routes.ts`, `intelligence-routes.ts`, `state-router.ts`
- **Inputs**: HTTP requests from client browser
- **Outputs**: HTTP responses, JSON API payloads, static HTML/JS assets
- **Events Published**: `SERVER_STARTED`, `SERVER_ERROR`
- **Events Consumed**: None
- **Current Status**: `Production`
- **Technical Debt**: Low
- **Priority**: `P0`

#### 2. Enterprise State Store
- **Module Name**: `EnterpriseStateStore`
- **Directory**: `/server/core/state/enterprise-state-store.ts`
- **Purpose**: Singleton in-memory storage holding canonical `EnterpriseState` snapshot.
- **Owner**: Core State Team
- **Dependencies**: `enterprise-state.ts`
- **Inputs**: State mutations from `EnterpriseStateSync`
- **Outputs**: Current `EnterpriseState` object snapshot
- **Events Published**: `STATE_UPDATED`
- **Events Consumed**: None
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 3. Enterprise State Sync
- **Module Name**: `EnterpriseStateSync`
- **Directory**: `/server/core/state/enterprise-state-sync.ts`
- **Purpose**: Atomically merges normalized entities into canonical state, validates state transitions, and emits telemetry.
- **Owner**: Core State Team
- **Dependencies**: `EnterpriseStateStore`, `EnterpriseStateAdapter`, `EnterpriseStateValidator`, `EnterpriseStateWatchdog`, `TelemetryBus`
- **Inputs**: `StandardNormalizedEntity` arrays from connectors
- **Outputs**: Updated `EnterpriseState`, `TelemetryEnvelope`
- **Events Published**: `state.updated`, `telemetry.emitted`
- **Events Consumed**: Connector sync results
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 4. Enterprise State Adapter
- **Module Name**: `EnterpriseStateAdapter`
- **Directory**: `/server/connectors/normalization/enterprise-state-adapter.ts`
- **Purpose**: Maps normalized entity payloads (`GOOGLE_WORKSPACE`, `YOUTUBE`, `FINANCE`, etc.) into structured `EnterpriseState` sectors.
- **Owner**: Normalization Team
- **Dependencies**: `enterprise-state.ts`
- **Inputs**: `StandardNormalizedEntity`
- **Outputs**: Sector updates for `state.google`, `state.youtube`, `state.finance`, etc.
- **Events Published**: None
- **Events Consumed**: None
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 5. Telemetry Bus
- **Module Name**: `TelemetryBus`
- **Directory**: `/server/core/telemetry/telemetry-bus.ts`
- **Purpose**: In-memory pub/sub message bus with replay buffer for cross-module event dispatching.
- **Owner**: Telemetry Team
- **Dependencies**: `TelemetryEnvelope`, `telemetry-dispatcher.ts`
- **Inputs**: Published `TelemetryEnvelope` messages
- **Outputs**: Dispatched messages to topic handlers, replay array
- **Events Published**: Topic-specific telemetry events
- **Events Consumed**: Published envelopes
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 6. Telemetry Validator
- **Module Name**: `TelemetryValidator`
- **Directory**: `/server/core/telemetry/telemetry-validator.ts`
- **Purpose**: Validates incoming `TelemetryEnvelope` structural completeness, null-safety, and schema compliance.
- **Owner**: Telemetry Team
- **Dependencies**: `telemetry-envelope.ts`
- **Inputs**: `TelemetryEnvelope`
- **Outputs**: `TelemetryValidationResult` (`isValid`, `errors`, `warnings`)
- **Events Published**: None
- **Events Consumed**: None
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

---

### Connector Modules

#### 7. Google Identity Connector
- **Module Name**: `GoogleIdentityConnector`
- **Directory**: `/server/connectors/google/google-connector.ts`
- **Purpose**: Ingests Google UserInfo and Google Workspace telemetry (Drive, Calendar, Gmail, Sheets).
- **Owner**: Connector Team
- **Dependencies**: `GoogleWorkspaceService`, `GoogleSessionManager`, `GoogleTokenStore`, `EnterpriseStateSync`, `TelemetryBus`
- **Inputs**: OAuth tokens, Google REST API endpoints
- **Outputs**: `StandardNormalizedEntity` (Type: `GOOGLE_WORKSPACE`)
- **Events Published**: `telemetry.google_workspace`
- **Events Consumed**: `oauth.callback`
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 8. Google Workspace Service
- **Module Name**: `GoogleWorkspaceService`
- **Directory**: `/server/connectors/google/google-workspace-service.ts`
- **Purpose**: Interacts with Google REST APIs (Drive, Calendar, Sheets, Gmail) with per-service fault isolation.
- **Owner**: Connector Team
- **Dependencies**: Native `fetch`, `google-types.ts`
- **Inputs**: Access Token, Google User Profile
- **Outputs**: `GoogleWorkspaceTelemetry` payload
- **Events Published**: None
- **Events Consumed**: None
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 9. Google Token Store
- **Module Name**: `GoogleTokenStore`
- **Directory**: `/server/connectors/google/google-token-store.ts`
- **Purpose**: Authenticated AES-256-GCM encryption/decryption of OAuth tokens and automatic token rotation.
- **Owner**: Security Team
- **Dependencies**: Node `crypto`, `google-types.ts`
- **Inputs**: `OAuthTokens`
- **Outputs**: Encrypted/Decrypted token payload, rotated access token
- **Events Published**: `token.refreshed`, `token.revoked`
- **Events Consumed**: None
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 10. YouTube Connector
- **Module Name**: `YouTubeConnector`
- **Directory**: `/server/connectors/google/youtube-connector.ts` & `/server/modules/youtube`
- **Purpose**: Ingests YouTube channel performance, subscriber metrics, video statistics, and analytics.
- **Owner**: Connector Team
- **Dependencies**: YouTube Data API v3, `youtube/oauth.ts`, `EnterpriseStateSync`
- **Inputs**: YouTube OAuth tokens
- **Outputs**: `StandardNormalizedEntity` (Type: `YOUTUBE`)
- **Events Published**: `telemetry.youtube`
- **Events Consumed**: `youtube.oauth.callback`
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 11. Google Analytics 4 Connector
- **Module Name**: `GA4Connector`
- **Directory**: `/server/connectors/google-analytics-4`
- **Purpose**: Ingests web traffic metrics, active users, session counts, and conversion statistics.
- **Owner**: Connector Team
- **Dependencies**: `ConnectorBase`, `GA4Normalizer`
- **Inputs**: GA4 Data API credentials
- **Outputs**: `StandardNormalizedEntity` (Type: `GA4`)
- **Events Published**: `telemetry.ga4`
- **Events Consumed**: Sync triggers
- **Current Status**: `Implemented`
- **Technical Debt**: None
- **Priority**: `P1`

#### 12. Google Search Console Connector
- **Module Name**: `GSCConnector`
- **Directory**: `/server/connectors/google-search-console`
- **Purpose**: Ingests SEO search performance, clicks, impressions, average position, and CTR metrics.
- **Owner**: Connector Team
- **Dependencies**: `ConnectorBase`, `GSCNormalizer`
- **Inputs**: GSC API credentials
- **Outputs**: `StandardNormalizedEntity` (Type: `GSC`)
- **Events Published**: `telemetry.gsc`
- **Events Consumed**: Sync triggers
- **Current Status**: `Implemented`
- **Technical Debt**: None
- **Priority**: `P1`

#### 13. GitHub Enterprise Connector
- **Module Name**: `GitHubConnector`
- **Directory**: `/server/connectors/github`
- **Purpose**: Ingests engineering activity, pull requests, commit rates, issues, and workflow success rates.
- **Owner**: Connector Team
- **Dependencies**: `ConnectorBase`, `GitHubNormalizer`
- **Inputs**: GitHub Personal Access Token / App Token
- **Outputs**: `StandardNormalizedEntity` (Type: `GITHUB`)
- **Events Published**: `telemetry.github`
- **Events Consumed**: Sync triggers
- **Current Status**: `Implemented`
- **Technical Debt**: None
- **Priority**: `P1`

#### 14. Cloudflare Enterprise Connector
- **Module Name**: `CloudflareConnector`
- **Directory**: `/server/connectors/cloudflare`
- **Purpose**: Ingests edge infrastructure request rates, cache ratios, bandwidth usage, and blocked threats.
- **Owner**: Connector Team
- **Dependencies**: `ConnectorBase`, `CloudflareNormalizer`
- **Inputs**: Cloudflare API Token
- **Outputs**: `StandardNormalizedEntity` (Type: `CLOUDFLARE`)
- **Events Published**: `telemetry.cloudflare`
- **Events Consumed**: Sync triggers
- **Current Status**: `Implemented`
- **Technical Debt**: None
- **Priority**: `P1`

#### 15. Stripe Enterprise Connector
- **Module Name**: `StripeConnector`
- **Directory**: `/server/connectors/stripe`
- **Purpose**: Ingests financial MRR, gross volume, active subscriptions, and churn metrics.
- **Owner**: Connector Team
- **Dependencies**: `ConnectorBase`, `StripeNormalizer`
- **Inputs**: Stripe Secret Key
- **Outputs**: `StandardNormalizedEntity` (Type: `STRIPE`)
- **Events Published**: `telemetry.stripe`
- **Events Consumed**: Sync triggers
- **Current Status**: `Implemented`
- **Technical Debt**: None
- **Priority**: `P1`

#### 16. Supabase Enterprise Connector
- **Module Name**: `SupabaseConnector`
- **Directory**: `/server/connectors/supabase`
- **Purpose**: Ingests database size, row counts, active connections, and query latency metrics.
- **Owner**: Connector Team
- **Dependencies**: `ConnectorBase`, `SupabaseNormalizer`
- **Inputs**: Supabase Service Key
- **Outputs**: `StandardNormalizedEntity` (Type: `SUPABASE`)
- **Events Published**: `telemetry.supabase`
- **Events Consumed**: Sync triggers
- **Current Status**: `Implemented`
- **Technical Debt**: None
- **Priority**: `P1`

---

### Executive Intelligence & Reasoning Modules

#### 17. Intelligence Orchestrator
- **Module Name**: `IntelligenceOrchestrator`
- **Directory**: `/server/intelligence/intelligence-orchestrator.ts`
- **Purpose**: Master orchestrator evaluating `EnterpriseState` and invoking narrative, risk, opportunity, and recommendation sub-engines.
- **Owner**: AI Intelligence Team
- **Dependencies**: `NarrativeEngine`, `ExecutiveScoreEngine`, `RiskEngine`, `OpportunityEngine`, `RecommendationEngine`, `EnterpriseStateManager`
- **Inputs**: `EnterpriseState` snapshot
- **Outputs**: Complete `ExecutiveIntelligenceReport` payload
- **Events Published**: `intelligence.compiled`
- **Events Consumed**: `state.updated`
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 18. Narrative Engine
- **Module Name**: `NarrativeEngine`
- **Directory**: `/server/intelligence/narrative-engine.ts`
- **Purpose**: Compiles daily and weekly executive narrative summaries from canonical state diffs.
- **Owner**: AI Intelligence Team
- **Dependencies**: `EnterpriseState`, `@google/genai`
- **Inputs**: Current and historical `EnterpriseState`
- **Outputs**: Structured executive narrative briefs
- **Events Published**: `narrative.compiled`
- **Events Consumed**: None
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 19. Executive Score Engine
- **Module Name**: `ExecutiveScoreEngine`
- **Directory**: `/server/intelligence/executive-score-engine.ts`
- **Purpose**: Computes weighted corporate health scores (0–100) across Financial, Product, Engineering, Marketing, Infrastructure, and Customer sectors.
- **Owner**: AI Intelligence Team
- **Dependencies**: `EnterpriseState`
- **Inputs**: Sector metrics
- **Outputs**: `CorporateHealthScore` breakdown
- **Events Published**: `scores.calculated`
- **Events Consumed**: None
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 20. Risk Engine
- **Module Name**: `RiskEngine`
- **Directory**: `/server/intelligence/risk-engine.ts`
- **Purpose**: Identifies cross-domain operational, security, financial, and infrastructure risk factors.
- **Owner**: AI Intelligence Team
- **Dependencies**: `EnterpriseState`
- **Inputs**: `EnterpriseState`
- **Outputs**: Prioritized `RiskFactor` list
- **Events Published**: `risks.assessed`
- **Events Consumed**: None
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 21. Opportunity Engine
- **Module Name**: `OpportunityEngine`
- **Directory**: `/server/intelligence/opportunity-engine.ts`
- **Purpose**: Synthesizes strategic growth opportunities and efficiency gains from state patterns.
- **Owner**: AI Intelligence Team
- **Dependencies**: `EnterpriseState`
- **Inputs**: `EnterpriseState`
- **Outputs**: Impact-scored `StrategicOpportunity` list
- **Events Published**: `opportunities.assessed`
- **Events Consumed**: None
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 22. Recommendation Engine
- **Module Name**: `RecommendationEngine`
- **Directory**: `/server/intelligence/recommendation-engine.ts`
- **Purpose**: Formulates actionable, prioritized executive recommendations backed by confidence scores.
- **Owner**: AI Intelligence Team
- **Dependencies**: `RiskEngine`, `OpportunityEngine`, `EnterpriseState`
- **Inputs**: Risk factors, opportunities, current state
- **Outputs**: Prioritized `ExecutiveRecommendation` list
- **Events Published**: `recommendations.generated`
- **Events Consumed**: None
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

---

### Watchdogs & Health Modules

#### 23. Google Watchdog
- **Module Name**: `GoogleWatchdog`
- **Directory**: `/server/connectors/google/google-watchdog.ts`
- **Purpose**: Audits Google session integrity, clock drift, token replay attacks, and scope revocations.
- **Owner**: Security Team
- **Dependencies**: `GoogleSessionManager`, `GoogleTokenStore`
- **Inputs**: Active session metadata, system timestamp
- **Outputs**: Security audit incidents, health metrics
- **Events Published**: `security.incident`
- **Events Consumed**: Session updates
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 24. Enterprise State Watchdog
- **Module Name**: `EnterpriseStateWatchdog`
- **Directory**: `/server/core/state/enterprise-state-watchdog.ts`
- **Purpose**: Audits state transition boundaries, flags out-of-range state spikes, and ensures data integrity.
- **Owner**: Core State Team
- **Dependencies**: `EnterpriseStateStore`
- **Inputs**: State diffs
- **Outputs**: State boundary alerts
- **Events Published**: `state.boundary_violation`
- **Events Consumed**: `state.updated`
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 25. Telemetry Watchdog
- **Module Name**: `TelemetryWatchdog`
- **Directory**: `/server/core/telemetry/telemetry-watchdog.ts`
- **Purpose**: Monitors Telemetry Bus message throughput, dropped events, and malformed envelope ratios.
- **Owner**: Telemetry Team
- **Dependencies**: `TelemetryBus`
- **Inputs**: Bus metrics
- **Outputs**: Bus health scorecard
- **Events Published**: `telemetry.bus_degraded`
- **Events Consumed**: `telemetry.emitted`
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

---

### Dashboard Modules (`/src/components`)

#### 26. Google Connection Dashboard
- **Module Name**: `GoogleConnectionDashboard`
- **Directory**: `/src/components/GoogleConnectionDashboard.tsx`
- **Purpose**: Executive UI for managing Google Identity & Workspace authorization, viewing connection status, scope clearance, and REST API telemetry metrics.
- **Owner**: Frontend UI Team
- **Dependencies**: React, Lucide React, REST API (`/api/connectors/google/*`)
- **Inputs**: User interaction clicks, `/api/connectors/google/status`
- **Outputs**: UI rendering of connection status, Workspace quotas, and pipeline verification
- **Events Published**: None
- **Events Consumed**: User UI actions
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 27. Autonomous CEO Dashboard
- **Module Name**: `AutonomousCEODashboard`
- **Directory**: `/src/components/AutonomousCEODashboard.tsx`
- **Purpose**: Executive UI displaying top-level corporate health scores, autonomous decision feeds, active initiatives, and AI executive summaries.
- **Owner**: Frontend UI Team
- **Dependencies**: React, Lucide React, REST API (`/api/intelligence/*`)
- **Inputs**: `/api/intelligence/summary`
- **Outputs**: High-density executive command center
- **Events Published**: None
- **Events Consumed**: None
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

#### 28. Enterprise Connector Center
- **Module Name**: `EnterpriseConnectorCenter`
- **Directory**: `/src/components/EnterpriseConnectorCenter.tsx`
- **Purpose**: Management grid displaying active status, health, and sync freshness across all 8 enterprise connectors.
- **Owner**: Frontend UI Team
- **Dependencies**: React, Lucide React
- **Inputs**: Connector status endpoints
- **Outputs**: Connector health matrix UI
- **Events Published**: None
- **Events Consumed**: None
- **Current Status**: `Production`
- **Technical Debt**: None
- **Priority**: `P0`

*(Note: Additional 90+ frontend dashboards under `/src/components/` operate as domain-specific rendering modules for Causal Intelligence, Channel Twin, Execution Center, Memory Reconciliation, Revenue Governance, and Strategic Doctrine).*

---

### Enterprise Observability & Health Monitoring Modules

#### 29. Runtime Health Registry
- **Module Name**: `RuntimeHealthRegistry`
- **Directory**: `/server/core/runtime/runtime-health.ts`
- **Purpose**: Central health registry exposing operational status, latency, error counts, and heartbeats for 15 core subsystems.
- **Owner**: Core Runtime Team
- **Dependencies**: `HeartbeatService`, `ConnectorHealthMonitor`, `TelemetryMonitor`, `StateMonitor`, `AiMonitor`, `WatchdogMonitor`, `ApiMetricsTracker`, `MemoryDiagnostics`
- **Inputs**: Subsystem metrics
- **Outputs**: `PlatformHealthOverview`
- **Current Status**: `Production`
- **Priority**: `P0`

#### 30. Heartbeat Service
- **Module Name**: `HeartbeatService`
- **Directory**: `/server/core/runtime/heartbeat.ts`
- **Purpose**: 30-second background process collector for CPU usage, memory, event loop delay, and queue size.
- **Owner**: Core Runtime Team
- **Dependencies**: Node `process` API, `ConnectorHealthMonitor`, `TelemetryMonitor`
- **Outputs**: `HeartbeatPayload`
- **Current Status**: `Production`
- **Priority**: `P0`

#### 31. Connector Health Monitor
- **Module Name**: `ConnectorHealthMonitor`
- **Directory**: `/server/core/runtime/connector-health.ts`
- **Purpose**: Tracks sync freshness, duration, record counts, errors, and OAuth expiration across all 8 enterprise connectors.
- **Owner**: Core Runtime Team
- **Outputs**: `ConnectorsOverviewReport`
- **Current Status**: `Production`
- **Priority**: `P0`

#### 32. TelemetryBus Monitor
- **Module Name**: `TelemetryMonitor`
- **Directory**: `/server/core/runtime/telemetry-monitor.ts`
- **Purpose**: Tracks events/sec, queue depth, validation failures, payload sizes, and event type distributions.
- **Owner**: Core Runtime Team
- **Outputs**: `TelemetryBusMetrics`
- **Current Status**: `Production`
- **Priority**: `P0`

#### 33. State Monitor
- **Module Name**: `StateMonitor`
- **Directory**: `/server/core/runtime/state-monitor.ts`
- **Purpose**: Tracks canonical entity counts, merge durations, cache hit ratios, and state memory utilization.
- **Owner**: Core Runtime Team
- **Outputs**: `EnterpriseStateMetrics`
- **Current Status**: `Production`
- **Priority**: `P0`

#### 34. AI Engine Monitor
- **Module Name**: `AiMonitor`
- **Directory**: `/server/core/runtime/ai-monitor.ts`
- **Purpose**: Tracks execution latency, token counts, cost estimations ($USD), and fallback occurrences across Gemini AI engines.
- **Owner**: Core Runtime Team
- **Outputs**: `AiEngineMetrics`
- **Current Status**: `Production`
- **Priority**: `P0`

#### 35. Watchdog Monitor
- **Module Name**: `WatchdogMonitor`
- **Directory**: `/server/core/runtime/watchdog-monitor.ts`
- **Purpose**: Tracks active status, objects checked, and recovery cycles across background watchdogs.
- **Owner**: Core Runtime Team
- **Outputs**: `WatchdogOverviewReport`
- **Current Status**: `Production`
- **Priority**: `P0`

#### 36. API Metrics Tracker
- **Module Name**: `ApiMetricsTracker` & `apiMetricsMiddleware`
- **Directory**: `/server/core/runtime/api-metrics.ts`
- **Purpose**: Middleware tracking Express REST API throughput, p95/p99 latency distributions, status codes, and payload sizes.
- **Owner**: Core Runtime Team
- **Outputs**: `ApiMetricsReport`
- **Current Status**: `Production`
- **Priority**: `P0`

#### 37. Memory Diagnostics
- **Module Name**: `MemoryDiagnostics`
- **Directory**: `/server/core/runtime/memory-diagnostics.ts`
- **Purpose**: Inspects Node heap utilization, RSS, external buffers, and allocation profiling.
- **Owner**: Core Runtime Team
- **Outputs**: `MemoryDiagnosticsReport`
- **Current Status**: `Production`
- **Priority**: `P0`

#### 38. Error Classifier
- **Module Name**: `ErrorClassifier`
- **Directory**: `/server/core/runtime/error-classifier.ts`
- **Purpose**: Categorizes errors across 10 defined domains and computes resolution rates.
- **Owner**: Core Runtime Team
- **Outputs**: `ErrorStatistics`
- **Current Status**: `Production`
- **Priority**: `P0`

#### 39. Alert Engine
- **Module Name**: `AlertEngine`
- **Directory**: `/server/core/runtime/alert-engine.ts`
- **Purpose**: Evaluates metric rules and manages system alerts across warning, critical, and fatal severity levels.
- **Owner**: Core Runtime Team
- **Outputs**: `AlertEngineSummary`
- **Current Status**: `Production`
- **Priority**: `P0`

#### 40. Observability API Router
- **Module Name**: `RuntimeRouter`
- **Directory**: `/server/core/runtime/runtime-routes.ts`
- **Purpose**: Express router serving `/api/runtime/*` REST API observability endpoints.
- **Owner**: Core Runtime Team
- **Outputs**: Live JSON observability payloads
- **Current Status**: `Production`
- **Priority**: `P0`

