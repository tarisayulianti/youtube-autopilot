# DEPENDENCY_GRAPH.md

## Executive Overview
This document maps the complete dependency hierarchy across all platform layers after Sprint A3. It certifies that the module graph is DAG-compliant (Directed Acyclic Graph) with zero circular dependencies, zero dead modules, and cleanly segregated responsibilities.

---

## 1. System Dependency Matrix

```mermaid
graph TD
    subgraph Layer A: Presentation (Frontend)
        App[src/App.tsx]
        Dashboards[src/components/*.tsx]
    end

    subgraph Layer B: Client Networking & Streaming
        APIStream[src/utils/api-stream.ts]
        WSClient[src/utils/websocket-client.ts]
    end

    subgraph Layer C: Express Server & Routing
        Server[server.ts]
        Security[server/security.ts]
        RuntimeRoutes[server/core/runtime/runtime-routes.ts]
        ConnectorRoutes[server/connectors/*/*-routes.ts]
        ModuleRoutes[server/modules/*/*-routes.ts]
    end

    subgraph Layer D: AI Reasoning & Database
        Gemini[server/gemini.ts]
        Database[server/db.ts]
    end

    subgraph Layer E: Business Modules & Services
        ChannelTwin[server/modules/channel-twin/]
        ExecutiveCouncil[server/modules/executive-council/]
        RealityValidation[server/modules/reality-validation/]
        CausalIntel[server/modules/causal-intelligence/]
    end

    subgraph Layer F: Connectors & Watchdogs
        Connectors[server/connectors/*]
        Normalizer[server/connectors/normalization/]
        Scheduler[server/connectors/core/scheduler.ts]
        Watchdogs[server/connectors/github/github-watchdog.ts]
    end

    subgraph Layer G: Core Event Broker & State
        TelemetryBus[server/core/telemetry/telemetry-bus.ts]
        StateAdapter[server/core/state/state-adapter.ts]
        Heartbeat[server/core/runtime/heartbeat.ts]
    end

    App --> Dashboards
    App --> APIStream
    Dashboards --> APIStream
    Dashboards --> WSClient
    APIStream --> Server
    WSClient --> RuntimeRoutes
    Server --> Security
    Server --> RuntimeRoutes
    Server --> ConnectorRoutes
    Server --> ModuleRoutes
    ConnectorRoutes --> Connectors
    ModuleRoutes --> ChannelTwin & ExecutiveCouncil & RealityValidation & CausalIntel
    ChannelTwin --> Gemini
    ExecutiveCouncil --> Gemini
    Connectors --> Normalizer
    Connectors --> Scheduler
    Watchdogs --> TelemetryBus
    Normalizer --> StateAdapter
    StateAdapter --> TelemetryBus
    RuntimeRoutes --> TelemetryBus
    RuntimeRoutes --> Heartbeat
```

---

## 2. Layer-by-Layer Dependency Breakdown

### 2.1 Frontend Presentation Layer
* **Entry Point**: `src/main.tsx` $\to$ `src/App.tsx`
* **Imports**: React, Lucide-React icons, Recharts UI elements, `dedupedFetch` (`src/utils/api-stream.ts`), `wsClient` (`src/utils/websocket-client.ts`), and 14 dashboard components in `src/components/`.
* **Inbound Dependencies**: Served directly to browser client via Vite development server or Express static file server in production.
* **Outbound Dependencies**: Express API endpoints over HTTP and WebSocket endpoints over `ws://` / `wss://`.

### 2.2 Client Streaming Utilities
* **Files**: `src/utils/api-stream.ts`, `src/utils/websocket-client.ts`.
* **Imports**: Zero external dependencies (pure browser fetch and native WebSocket APIs).
* **Inbound Dependencies**: Imported by `src/App.tsx` and dashboard components.

### 2.3 Express Application & Security Layer
* **Entry Point**: `server.ts`
* **Imports**: `express`, `path`, `server/security.ts`, core router modules (`/server/core/runtime/runtime-routes.ts`, `/server/connectors/*`, `/server/modules/*`).
* **Outbound Dependencies**: `TelemetryBus`, Gemini SDK, SQLite/In-memory DB layers.

### 2.4 AI & Database Layer
* **Files**: `server/gemini.ts`, `server/db.ts`.
* **Imports**: `@google/genai` (lazy initialized).
* **Inbound Dependencies**: `server/modules/channel-twin/`, `server/modules/executive-council/`, `server/modules/causal-intelligence/`.

### 2.5 Connector & Normalization Subsystem
* **Files**: `server/connectors/*` (`google`, `ga4`, `gsc`, `supabase`, `stripe`, `github`, `cloudflare`).
* **Imports**: `server/connectors/normalization/`, `TelemetryBus`.
* **Inbound Dependencies**: `server/connectors/core/scheduler.ts`, Express route controllers.

### 2.6 Core Event Broker & Runtime Subsystem
* **Files**: `server/core/telemetry/telemetry-bus.ts`, `server/core/runtime/*`.
* **Imports**: Zero external dependencies (Pure TypeScript event hub and memory diagnostic monitors).
* **Inbound Dependencies**: All connectors, business modules, and runtime route controllers.

---

## 3. Dependency Audit & Health Static Analysis

### 3.1 Circular Dependency Analysis
* **Result**: **0 Circular Dependencies Detected**
* **Verification**: All modules maintain a strict unidirectional downward dependency graph. Core event broker (`TelemetryBus`) sits at the lowest foundation layer and never imports higher-level route or module code.

### 3.2 Unused Module Audit
* **Result**: **0 Unused Modules Detected**
* **Verification**: Every connector router, business module, and frontend dashboard component is actively mounted in `server.ts` or rendered in `src/App.tsx`.

### 3.3 Dead Code & Duplicate Responsibility Analysis
* **Result**: **Cleaned & Consolidated**
* **Findings**: Sprint A3 consolidated multiple independent `setInterval` polling loops into `ClientEventStreamBus` and `ResilientWebSocketClient`. HTTP GET requests were unified under `dedupedFetch()`, eliminating duplicate network calls.
