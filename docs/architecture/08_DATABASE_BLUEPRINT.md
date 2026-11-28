# Database Blueprint
## Storage Engines, Schemas, and Migration Specifications

---

### Overview
The platform leverages a hybrid memory-and-file-system data storage blueprint designed for resilience and atomic consistency. This document charts current implementations and details upcoming database migrations.

---

### Storage Topology

```
                  ┌─────────────────────────────────┐
                  │      Express System Kernel      │
                  └────────┬───────────────┬────────┘
                           │               │
     (Atomic file writes)  ▼               ▼  (In-Memory Store)
                  ┌───────────────┐ ┌───────────────┐
                  │  File System  │ │  Memory RAM   │
                  │ (app_db.json) │ │(State/Regs)  │
                  └───────────────┘ └───────────────┘
```

---

### Data Source Registry

#### 1. Canonical State Database (`app_db.json`)
* **Purpose**: Primary repository containing company schemas, video publish records, and operational configurations.
* **Storage Type**: File System (Asynchronous, atomic serialized JSON)
* **Access Layer**: Direct access via `/server/db.ts`
* **Status**: `DONE`

#### 2. Runtime Telemetry Registry (`RuntimeRegistry`)
* **Purpose**: Tracks active heartbeat stats, memory usage bytes, and crash reports of the 23 runtimes.
* **Storage Type**: In-Memory (RAM / Singleton Map)
* **Access Layer**: `RuntimeRegistry.getInstance()`
* **Status**: `DONE`

#### 3. Thread Work Queue (`WorkerManager` Queue)
* **Purpose**: Coordinates deferred rendering tasks and asynchronous API requests.
* **Storage Type**: In-Memory Queue (RAM)
* **Access Layer**: `WorkerManager` Instance Methods
* **Status**: `DONE`

#### 4. Real-time Cloud Store (Future Firestore)
* **Purpose**: Cloud-scale database providing real-time data sync, security rules, and user-tenant isolation.
* **Storage Type**: NoSQL Document Database (Google Cloud Firestore)
* **Status**: `PLANNED`

#### 5. Corporate Relational Store (Future PostgreSQL / Cloud SQL)
* **Purpose**: High-fidelity transactional database for billing invoice processing, team roles, and structured telemetry tables.
* **Storage Type**: Relational (PostgreSQL via Cloud SQL)
* **Status**: `PLANNED`

#### 6. Distributed High-Speed Cache (Future Redis)
* **Purpose**: High-throughput distributed lock manager, rate-throttling controller, and event-bus broker.
* **Storage Type**: Key-Value Memory Cache (Redis/MemoryStore)
* **Status**: `FUTURE`

---

### Standard JSON Database Schema Structure
The active persistent schema in `/data/app_db.json` is structures as:
```json
{
  "channels": [],
  "videos": [],
  "workflows": [],
  "agents": [],
  "tenants": [],
  "billing_invoices": [],
  "support_tickets": [],
  "analytics_snapshots": [],
  "system_logs": []
}
```

---

### Dependencies
* **Filesystem Safety**: The JSON file writes rely on Node's native `fs.promises` and `path` modules.
* **Drizzle ORM (Planned)**: The upcoming PostgreSQL deployment will leverage Drizzle ORM for schema migration and type-safety.

---

### Current Status
* **JSON File Storage**: `DONE`
* **Telemetry & Registry RAM storage**: `DONE`

---

### Future Status
* **Firestore Schema Mapping & Verification**: `PLANNED`
* **Cloud SQL Schema Creation with Migration Scripts**: `PLANNED`

---

### Technical Notes
The local JSON writer employs an **atomic dual-write strategy**. When updating state:
1. It writes the updated payload to a temporary file: `app_db.json.tmp`.
2. Upon successful write verification, it calls `fs.rename()` to overwrite `app_db.json` atomically.
This guarantees that if the process terminates mid-write, the database file is never corrupted or left in a truncated state.

---

### Risk
* **Concurrency Race Conditions**: If multiple asynchronous calls write to `app_db.json` simultaneously, updates can be lost. (Mitigated by a strict in-memory serializing write queue inside `db.ts`).

---

### Roadmap
* **COMPLETED**: Atomic dual-write JSON storage and runtime memory registry.
* **CURRENT**: Maintaining schema standards and checking validation thresholds.
* **NEXT**: Implementing Firestore connection handlers using the Firebase Admin SDK.
* **FUTURE**: Setting up automated PostgreSQL daily snapshot schedules.
