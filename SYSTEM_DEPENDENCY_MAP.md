# System Dependency Map
**Date:** July 5, 2026

## Core Architectural Layers

### Level 1: Ingestion (Connectors)
- **Dependencies:** Google APIs, Stripe REST API, GitHub API, Cloudflare API, Supabase API
- **Outputs:** `*RawData` mapped to internal schema constraints.

### Level 2: Normalization (Telemetry Bus)
- **Dependencies:** Ingestion Connectors (Level 1)
- **Outputs:** `NormalizedData`, `TelemetryEnvelope`
- **Guarantees:** Circuit Breaker limits, Rate Limits.

### Level 3: Enterprise State & History
- **Dependencies:** Telemetry Bus (Level 2), `AutomaticSnapshotScheduler`
- **Outputs:** `EnterpriseState` (Immutable active representation), `VersionedStateSnapshot` (Historical).

### Level 4: Strategic & Tactical Governance
- **Dependencies:** Enterprise State (Level 3), Historical Store, Reconciliation Engine
- **Outputs:** `RevenueIntelligence`, `ExecutiveActionLedger`

### Level 5: Presentation & Action
- **Dependencies:** Level 3 & Level 4 outputs.
- **Outputs:** Dashboards, React Rendering Engine, Executive Reports.
