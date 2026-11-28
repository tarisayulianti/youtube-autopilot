# Data Flow
## Data Lifecycle, Normalization, and Persistence Specification

---

### Overview
Data within the platform undergoes a rigorous lifecycle: from raw external API ingestion, normalization into unified system formats, preservation inside the central database layer, and final visualization within the client React dashboards.

---

### Architecture & Data Pipelines

```
 [Raw External Data] (YouTube, GA4, Stripe, Slack)
          │
          ▼ (Connector Ingestion Layer)
   Connector Ingestion
          │
          ▼ (Applies standard schemas)
   Normalizer Component (StandardNormalizedEntity)
          │
          ▼ (Fires telemetry.ingested event)
  State Orchestrator Engine (db.ts / app_db.json)
          │
          ├─► File Persistence (Immediate atomic write)
          │
          ▼ (REST API endpoints)
   Express Response (Served under standardized JSON)
          │
          ▼ (Client React Hooks)
   Client Command Center Dashboard
```

---

### Data Pipeline Stages

#### 1. Origin (Inflow / Where Data Comes From)
* **API Ingestion**: Raw JSON objects are pulled periodically or received via webhooks from Google Workspace, YouTube v3 API, GitHub Enterprise, and GA4 telemetry pipelines.
* **Manual Inputs**: Corporate operators input manual directives, goals, and credentials via client command-center dialog forms.

#### 2. Normalization & Transformation (How it is Transformed)
* Raw structures are immediately stripped of non-essential metadata and transformed into a unified corporate object contract: **`StandardNormalizedEntity`**.
* The payload is timestamped and wrapped with source markers (e.g. `source: 'youtube'`).

#### 3. State Ingestion & Orchestration (Where it Goes)
* Normalized entities are passed into the `StateManager` (inside `/server/core/state/`).
* The orchestrator validates the object against integrity constraints (e.g., verifying active workspace and tenant profiles).

#### 4. Storage & Persistence (Where it is Stored)
* **Local Atomic Filesystem Storage**: Active corporate state is stored inside `/data/app_db.json`. Any write is atomic (uses temporary file writing then renaming to prevent corruption).
* **System Telemetry**: In-memory statistics (CPU/Memory usage of runtimes, crash histories) are logged in the `RuntimeRegistry` instance.

#### 5. Data Lifetime & Eviction
* **Workspace Data**: Retained indefinitely as a core corporate resource.
* **Telemetry History**: Kept in a rolling 24-hour buffer in memory, with aggregated hourly metrics written to disk.
* **Runtime Diagnostic Log Traces**: Rotated when files exceed 10MB in size.

---

### Operations, Ownership, and Security

| Data Domain | Original Source | Normalizer Owner | Destination | Security Strategy | Lifetime |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **YouTube Videos** | YouTube Data API | YouTube Module | `/data/app_db.json` | Token Auth, SSL | Indefinite |
| **OAuth Credentials** | Google OAuth Consent | Connectors Hub | Encrypted JSON File | AES-256 GCM Storage | Till Revoked |
| **AI Prompt Logs** | Gemini SDK Loops | Agent Supervisor | `/data/app_db.json` | SSL, PII Stripped | 90 Days |
| **Active Runtimes** | System Heartbeats | Runtime Registry | Memory (RAM) | Local Only | 24 Hours |
| **Tenant Metadata** | SaaS Onboarding | Tenant Module | `/data/app_db.json` | Strictly isolated | Indefinite |

---

### Current Status
* **Canonical Normalization**: `DONE` (Full schema uniformity for channels, analytics, and assets)
* **Atomic JSON Preservation**: `DONE` (Synchronized file writes with zero-corruption guarantees)

---

### Future Status
* **Dynamic Firestore Real-time Persistence**: `PLANNED`
* **Secure Relational Cloud SQL Storage**: `PLANNED`

---

### Technical Notes
State modifications are strictly append-only or atomic. This ensures that in the event of a sudden container reboot on Cloud Run, the persistent state remains intact without partial file writes.

---

### Risk
* **JSON File I/O Bottleneck**: As the database grows, loading and stringifying `app_db.json` can block the single-threaded Node.js event-loop. (Mitigated by partitioning collections or migrating to relational/document cloud stores).

---

### Roadmap
* **COMPLETED**: Normalized telemetry schemas and file-level atomic serialization pipelines.
* **CURRENT**: Performance benchmarking the load times of `app_db.json`.
* **NEXT**: Writing database interfaces to support seamless Firestore integration.
* **FUTURE**: Full distributed dual-write DB system (Cloud SQL & Firestore).
