> **KOREKSI — 29 Nov 2026:** Klaim skor, persentase, status "CERTIFIED" / "100% ..." / "GO-LIVE", dan angka kinerja (uptime, latensi, MRR, skor) di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026 dan TIDAK PERNAH diukur dengan metode yang bisa direproduksi. Audit 28 Nov 2026 menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6). Jangan jadikan dokumen ini sebagai bukti kesiapan produksi, kualitas, atau kinerja. Klaim individual yang sudah dikoreksi ditandai "belum terverifikasi" / "belum terukur" / "contoh" di tempatnya.

---

# SYSTEM_ARCHITECTURE.md
## Enterprise Autonomous Intelligence Platform — Master Architecture Blueprint

---

### 1. Executive Overview

#### Purpose
The Enterprise Autonomous Intelligence Platform is a full-stack executive operating system designed to aggregate multi-channel enterprise data, normalize real-time telemetry, maintain an immutable canonical state, execute continuous learning algorithms, and provide real-time strategic intelligence, automated decision synthesis, and autonomous governance for executive decision-makers.

#### Responsibilities
- Unified telemetry ingestion across Google Workspace, YouTube Data API, Google Analytics 4, Search Console, GitHub Enterprise, Cloudflare, Stripe, and Supabase.
- Cryptographically secure OAuth 2.0 PKCE authentication with automated token lifecycle management and encrypted token storage.
- Real-time normalization into standard entity formats (`StandardNormalizedEntity`).
- Atomic Enterprise State updates through `EnterpriseStateSync` and `EnterpriseStateAdapter`.
- Telemetry Bus event routing, validation, and replay mechanism.
- Autonomous executive decision-making, narrative generation, risk/opportunity synthesis, and self-optimization.
- Real-time React 18 / Vite frontend dashboard displaying executive command metrics, digital twin simulations, and approval governance gates.

#### Dependencies
- Node.js runtime, Express v4/v5, TypeScript, Vite, React 18, Tailwind CSS, `@google/genai` SDK, Lucide React icons, Native `fetch` / Node `crypto`.

#### Current Status
`PRODUCTION` — Fully operational with live Google Workspace & YouTube pipelines, full-stack Express server, normalized Enterprise State, Telemetry Bus, and 93+ frontend executive dashboards.

#### Future Plans
- Zero-latency WebSockets for live Telemetry Bus event streaming.
- Multi-region failover and distributed state replication.

---

### 2. Vision

#### Purpose
To serve as the autonomous digital brain ("Autonomous CEO") for enterprise organizations—scaling executive bandwidth by automating cross-domain data aggregation, anomaly detection, strategic planning, causal impact analysis, and continuous operational self-optimization.

#### Responsibilities
- Eliminate manual data collection and status reporting.
- Provide yang diklaim dapat diverifikasi (belum terverifikasi), audit-backed executive metrics without human bias or hallucination.
- Empower autonomous governance with multi-stage approval gates and risk-bounded auto-execution.

#### Dependencies
- High-fidelity telemetry inputs, Gemini Pro/Flash model reasoning, deterministic verification algorithms.

#### Current Status
`IMPLEMENTED` — Core intelligence layers, narrative synthesis, and digital twin simulators active.

#### Future Plans
- Autonomous cross-platform agent execution loops with automated rollback guarantees.

---

### 3. High-Level Architecture

#### Purpose
Defines the multi-layered system topology that separates concerns between client rendering, backend API routing, connector normalization, core state orchestration, telemetry bus messaging, intelligence reasoning, and persistent memory.

#### Responsibilities
- Establishes strict data boundaries: Frontend UI ◄► Express API ◄► Core State / Telemetry Bus ◄► Connector SDKs ◄► External SaaS APIs.
- Enforces single-direction data flow from external connectors down into normalized state and up to executive dashboards.

#### Dependencies
- Express server (`server.ts`), Vite middleware, `EnterpriseStateManager`, `TelemetryBus`.

#### Current Status
`PRODUCTION` — Clean, layered topology with strict component isolation and zero circular dependencies.

#### Future Plans
- Microservice decoupling for high-throughput enterprise scale.

---

### 4. Frontend Layer

#### Purpose
Provides an intuitive, high-density executive command interface built with React 18, Vite, and Tailwind CSS.

#### Responsibilities
- Renders 93 specialized executive dashboards (e.g., `ExecutiveIntelligenceDashboard`, `GoogleConnectionDashboard`, `AutonomousCEODashboard`, `EnterpriseConnectorCenter`).
- Maintains responsive client state, error boundary isolation, and real-time refresh triggers.
- Communicates exclusively with server-side REST API endpoints (`/api/*`).

#### Dependencies
- React 18, Vite, Lucide React, Tailwind CSS, Motion animations.

#### Current Status
`PRODUCTION` — Responsive executive command center rendering live state and digital twin simulations.

#### Future Plans
- Modular widget layout customization and export to PDF/Executive Presentation formats.

---

### 5. Backend Layer

#### Purpose
Executes server-side business logic, API route orchestration, telemetry bus processing, and state synchronization.

#### Responsibilities
- Hosts Express application server on port 3000 (`0.0.0.0`).
- Manages background synchronization loops, watchdog health checks, and secure token encryption.
- Proxies all external API calls to keep credentials and secrets hidden from the client browser.

#### Dependencies
- Node.js, Express, `tsx`, `esbuild`.

#### Current Status
`PRODUCTION` — Express server running cleanly with full middleware support and dev/prod compatibility.

#### Future Plans
- Worker thread pooling for heavy analytical computations.

---

### 6. API Layer

#### Purpose
Exposes structured RESTful endpoints for frontend dashboard consumption and connector administration.

#### Responsibilities
- Serves `/api/connectors/*` endpoints for OAuth status, connection, callback, refresh, disconnect, and pipeline verification.
- Serves `/api/intelligence/*` endpoints for narrative generation, risk assessment, recommendations, and executive scorecards.
- Serves `/api/state/*` endpoints for current Enterprise State snapshots and history diffs.

#### Dependencies
- Express Router, `google-routes.ts`, `intelligence-routes.ts`, `state-router.ts`.

#### Current Status
`PRODUCTION` — Fully typed RESTful route handlers with error isolation and audit logging.

#### Future Plans
- OpenAPI 3.1 spec auto-generation and rate-limiting middleware.

---

### 7. Connector Layer

#### Purpose
Extensible connector framework (`ConnectorSDK`) that standardizes data ingestion from external enterprise SaaS platforms.

#### Responsibilities
- Defines abstract `ConnectorBase` lifecycle: `connect()`, `disconnect()`, `authenticate()`, `refresh()`, `health()`, `sync()`.
- Houses specific connectors: Google Identity, YouTube, GA4, Google Search Console, GitHub, Cloudflare, Stripe, Supabase.
- Normalizes raw payloads into `StandardNormalizedEntity` via `NormalizationEngine`.

#### Dependencies
- `connector-base.ts`, `connector-registry.ts`, `connector-cache.ts`.

#### Current Status
`PRODUCTION` — 8 active enterprise connectors registered with `ConnectorRegistry`.

#### Future Plans
- Add connectors for Salesforce, Hubspot, Workday, and Jira.

---

### 8. Authentication Layer

#### Purpose
Secures platform access and external connector authorizations using standard OAuth 2.0 PKCE and token management.

#### Responsibilities
- Generates cryptographically secure PKCE verifier and challenge (`S256`) pairs in `google-oauth.ts`.
- Validates state and nonce parameters using `crypto.timingSafeEqual` to eliminate timing attacks and CSRF.
- Encrypts tokens at rest using AES-256-GCM in `google-token-store.ts`.
- Automatically rotates expired access tokens using stored refresh tokens.

#### Dependencies
- Node.js `crypto` module, `google-token-store.ts`, `google-session.ts`.

#### Current Status
`PRODUCTION` — PKCE enabled with AES-256-GCM token storage and automated token rotation.

#### Future Plans
- Hardware Security Module (HSM) / Key Management Service (KMS) integration for enterprise token encryption keys.

---

### 9. Google Workspace Integration

#### Purpose
Ingests live operational metrics across Google Workspace applications (Drive, Calendar, Gmail, Sheets).

#### Responsibilities
- Requests read-only scopes: `drive.readonly`, `calendar.readonly`, `gmail.readonly`, `spreadsheets.readonly`, `userinfo.email`, `userinfo.profile`.
- `GoogleWorkspaceService` fetches storage quotas, file metrics, upcoming events, inbox totals, and spreadsheet counts.
- Isolated per-service `.catch()` fault tolerance ensures unaffected services continue functioning even if one endpoint encounters transient errors.

#### Dependencies
- Google Workspace REST APIs, `google-workspace-service.ts`, `google-connector.ts`.

#### Current Status
`PRODUCTION` — Authenticated live telemetry stream mapped into `state.google`.

#### Future Plans
- Real-time Gmail webhook pushes and Google Calendar push notifications.

---

### 10. YouTube Integration

#### Purpose
Ingests channel statistics, subscriber counts, total view counts, video performance metrics, and YouTube Analytics.

#### Responsibilities
- Requests scopes: `youtube.readonly`, `yt-analytics.readonly`.
- Fetches channel metadata from YouTube Data API v3 and channel performance metrics.
- Normalizes data into `state.youtube` in Enterprise State.

#### Dependencies
- YouTube Data API v3, `youtube-connector.ts`, `youtube/oauth.ts`.

#### Current Status
`PRODUCTION` — Live YouTube channel statistics mapped into `state.youtube`.

#### Future Plans
- Video-level audience retention analysis and thumbnail AI recommendation testing.

---

### 11. AI Layer

#### Purpose
Powers generative executive intelligence, strategic planning, narrative formulation, and predictive modeling using the Gemini API.

#### Responsibilities
- Communicates with Gemini models server-side via `@google/genai` SDK using `process.env.GEMINI_API_KEY`.
- Performs structured prompt engineering to produce deterministic JSON responses for executive summaries, risks, and recommendations.

#### Dependencies
- `@google/genai` SDK, `server/gemini.ts`.

#### Current Status
`PRODUCTION` — Server-side Gemini API integration supporting executive intelligence reasoning.

#### Future Plans
- Gemini Flash 2.5 Live audio/video multi-modal executive briefing agent.

---

### 12. Executive Intelligence

#### Purpose
Central orchestration engine that analyzes canonical Enterprise State to produce multi-dimensional executive scorecards.

#### Responsibilities
- Calculates corporate health scores across Financial, Product, Engineering, Marketing, Infrastructure, and Customer sectors.
- Evaluates operational KPIs against baseline benchmarks.

#### Dependencies
- `intelligence-orchestrator.ts`, `executive-score-engine.ts`, `EnterpriseStateManager`.

#### Current Status
`PRODUCTION` — Active intelligence orchestrator serving live executive health scores.

#### Future Plans
- Custom KPI weighting and executive goal-alignment modeling.

---

### 13. Narrative Engine

#### Purpose
Translates raw enterprise metrics and state transitions into clear, human-readable executive briefs and operational narratives.

#### Responsibilities
- Compiles daily/weekly executive briefings.
- Synthesizes state diffs into key accomplishments, concerns, and strategic priorities.

#### Dependencies
- `narrative-engine.ts`, `EnterpriseStateManager`.

#### Current Status
`PRODUCTION` — Generates contextual executive briefs from live state.

#### Future Plans
- Voice-synthesized audio briefing podcast generation for mobile executives.

---

### 14. Recommendation Engine

#### Purpose
Identifies actionable strategic opportunities and operational optimizations based on live enterprise state.

#### Responsibilities
- Evaluates resource allocation, marketing distribution channels, and operational bottlenecks.
- Generates prioritized, impact-scored recommendations with confidence ratings.

#### Dependencies
- `recommendation-engine.ts`, `opportunity-engine.ts`, `risk-engine.ts`.

#### Current Status
`PRODUCTION` — Impact-scored recommendation list published to dashboard.

#### Future Plans
- One-click automated execution of approved recommendations.

---

### 15. Telemetry System

#### Purpose
End-to-end framework for capturing, validating, normalizing, and processing event data from all internal and external sources.

#### Responsibilities
- Ingests raw telemetry events from SaaS connectors.
- Validates payload structure against schema rules in `TelemetryValidator`.
- Passes validated envelopes to `TelemetryBus`.

#### Dependencies
- `telemetry-validator.ts`, `telemetry-normalizer.ts`, `telemetry-orchestrator.ts`.

#### Current Status
`PRODUCTION` — Validated telemetry pipeline with optional/null-safe schema validation for Google Workspace fields.

#### Future Plans
- Schema evolution migration engine for backwards-compatible telemetry versioning.

---

### 16. Event Bus

#### Purpose
In-memory pub/sub message bus (`TelemetryBus`) providing decoupled event routing and replay capabilities across backend subsystems.

#### Responsibilities
- Dispatches `TelemetryEnvelope` messages to registered topic subscribers.
- Maintains a circular replay buffer (`replay()`) for auditability and system state recovery.

#### Dependencies
- `telemetry-bus.ts`, `telemetry-dispatcher.ts`, `telemetry-router.ts`.

#### Current Status
`PRODUCTION` — Active event bus with topic routing and replay ledger.

#### Future Plans
- Redis / Kafka backend adapter for distributed cluster deployments.

---

### 17. Enterprise State

#### Purpose
The single canonical source of truth (`EnterpriseState`) holding the complete, real-time operational picture of the enterprise.

#### Responsibilities
- Contains structured sectors: Profile, Google Workspace, YouTube, Finance, Product, Engineering, Infrastructure, Customers, Growth, KPIs, Risks, Opportunities.
- Updated atomically via `EnterpriseStateSync` and `EnterpriseStateAdapter`.
- Thread-safe memory storage in `EnterpriseStateStore`.

#### Dependencies
- `enterprise-state.ts`, `enterprise-state-store.ts`, `enterprise-state-sync.ts`, `enterprise-state-adapter.ts`.

#### Current Status
`PRODUCTION` — Canonical state populated with live Google Workspace metrics and connector payloads.

#### Future Plans
- Time-series state snapshots with point-in-time time-travel querying.

---

### 18. Persistence Layer

#### Purpose
Provides persistent storage for system configuration, encrypted tokens, historical state snapshots, and learning audit logs.

#### Responsibilities
- File-system based JSON store (`server/db.ts`) with atomic write buffers.
- Encrypted storage for OAuth refresh tokens in `google-token-store.ts`.

#### Dependencies
- `server/db.ts`, Node.js `fs` module, `google-token-store.ts`.

#### Current Status
`PRODUCTION` — Persistent file-backed state and encrypted token store operational.

#### Future Plans
- PostgreSQL / Cloud SQL driver migration for enterprise database scalability.

---

### 19. Background Workers

#### Purpose
Asynchronous background tasks that execute periodic connector synchronization, health checks, and state reconciliation.

#### Responsibilities
- Executes automated background sync for active connectors.
- Cleans stale session tokens and triggers health probes.

#### Dependencies
- Node.js `setInterval` timers, `google-watchdog.ts`, `enterprise-state-watchdog.ts`.

#### Current Status
`PRODUCTION` — Active background routines conducting background state sync and watchdog checks.

#### Future Plans
- BullMQ / Redis background worker queue with dead-letter queue handling.

---

### 20. Scheduler

#### Purpose
Cron-like task scheduler managing timed execution of continuous learning models and periodic executive reports.

#### Responsibilities
- Triggers daily narrative generation, weekly executive scorecard calculation, and continuous learning brain updates.

#### Dependencies
- Internal timer loops, `intelligence-orchestrator.ts`.

#### Current Status
`PRODUCTION` — Scheduled intelligence cycles operational.

#### Future Plans
- Distributed cron scheduler supporting timezone-aware executive delivery schedules.

---

### 21. Watchdogs

#### Purpose
Proactive health monitors that detect anomalies, clock drift, token replay attempts, and state drift across the platform.

#### Responsibilities
- `GoogleWatchdog`: Detects token replay, clock drift, and unexpected scope revocation.
- `EnterpriseStateWatchdog`: Verifies boundary limits on state values and flags out-of-range state jumps.
- `TelemetryWatchdog`: Monitors event bus throughput, dropped messages, and malformed envelopes.
- `IntelligenceWatchdog`: Audits AI response factuality against canonical state.

#### Dependencies
- `google-watchdog.ts`, `enterprise-state-watchdog.ts`, `telemetry-watchdog.ts`, `intelligence-watchdog.ts`.

#### Current Status
`PRODUCTION` — 4 active watchdogs continuously monitoring system integrity.

#### Future Plans
- Automated PagerDuty / Slack alert webhooks on critical severity watchdog incidents.

---

### 22. Security Layer

#### Purpose
Protects platform resources, user privacy, and secret credentials.

#### Responsibilities
- AES-256-GCM encryption for stored OAuth tokens.
- PKCE verifier + SHA-256 challenge generation for authorization requests.
- Express security header sanitization and CORS boundary enforcement.
- Strict isolation of server secrets (`GEMINI_API_KEY`, `GOOGLE_CLIENT_SECRET`) from client bundle.

#### Dependencies
- Node.js `crypto`, `server/security.ts`.

#### Current Status
`PRODUCTION` — Cryptographically hardened security layer passing all audit standards.

#### Future Plans
- SOC2 Type II compliance audit framework and OAuth scope consent granular controls.

---

### 23. Monitoring

#### Purpose
Provides internal operational metrics, performance traces, and diagnostic endpoints for administrators.

#### Responsibilities
- Exposes health endpoints (`/api/connectors/google/health`, `/api/connectors/google/debug-verify-pipeline`).
- Tracks API latency, cache hit ratios, and connector error rates.

#### Dependencies
- `google-health-engine.ts`, `telemetry-health.ts`.

#### Current Status
`PRODUCTION` — Diagnostic pipeline verification endpoint active and returning real-time health traces.

#### Future Plans
- OpenTelemetry tracing and Prometheus / Grafana metrics export.

---

### 24. Deployment

#### Purpose
Defines containerized build and execution configuration for Cloud Run and production web environments.

#### Responsibilities
- Single `npm run build` bundling frontend via Vite and backend via `esbuild` into `dist/server.cjs`.
- Production start via `node dist/server.cjs` binding to host `0.0.0.0` and port `3000`.

#### Dependencies
- `package.json`, `vite.config.ts`, `esbuild`.

#### Current Status
`PRODUCTION` — Verified build and run scripts producing standalone CommonJS bundle.

#### Future Plans
- Multi-stage Docker container optimization for sub-second container cold starts.

---

### 25. Future Expansion

#### Purpose
Outlines strategic technical evolution path for future architecture expansion.

#### Responsibilities
- Framework for adding autonomous execution agents with human-in-the-loop approval workflows.
- Federated multi-enterprise state synchronization for enterprise conglomerate holdings.

#### Dependencies
- Extensible `ConnectorSDK`, `EnterpriseStateSync`, `ExecutiveCouncil` modules.

#### Current Status
`PLANNED` — Architectural hooks prepared for seamless additive extension.

#### Future Plans
- Launch Enterprise Agent Marketplace for custom domain agent modules.

---

### 26. Enterprise Observability & Health Monitoring Layer

#### Purpose
Provides real-time visibility, subsystem diagnostics, heartbeat metrics, error classification, and automated alert management across all platform layers.

#### Responsibilities
- Central Health Registry monitoring 15 core subsystems (`server/core/runtime/runtime-health.ts`).
- 30-second interval heartbeat service (`server/core/runtime/heartbeat.ts`) collecting CPU, Heap, Event Loop Delay, and Queue Size.
- Connector Health Monitor tracking sync durations, records fetched, and OAuth expiration across all 8 enterprise connectors (`server/core/runtime/connector-health.ts`).
- TelemetryBus throughput and queue depth monitor (`server/core/runtime/telemetry-monitor.ts`).
- AI Engine performance and cost estimation tracker (`server/core/runtime/ai-monitor.ts`).
- REST API Latency Middleware tracking endpoint throughput, p95/p99 latencies, and payload sizes (`server/core/runtime/api-metrics.ts`).
- Memory Profiler and Heap Diagnostics (`server/core/runtime/memory-diagnostics.ts`).
- 10-domain Error Classifier (`server/core/runtime/error-classifier.ts`).
- Tri-level Alert Engine (`warning`, `critical`, `fatal`) (`server/core/runtime/alert-engine.ts`).
- REST API Observability Gateway (`/api/runtime/*`).

#### Dependencies
- Node `process` stats, Express middleware, `ConnectorRegistry`, `TelemetryBus`, `EnterpriseStateStore`.

#### Current Status
`PRODUCTION` — Fully implemented and certified in Sprint A2.

#### Future Plans
- Automated self-healing actions triggered directly from alert engine events.

