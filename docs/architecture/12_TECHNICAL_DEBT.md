# Technical Debt
## Technical Debt Register & Engineering Refactoring Roadmap

---

### Overview
As systems evolve, certain architectural trade-offs are made. This document records identified technical debt in the platform, providing concrete codebase evidence, downstream operational impacts, and planned refactoring suggestions.

---

### Technical Debt Map

```
  HIGH PRIORITY DEBT             MEDIUM PRIORITY DEBT           LOW PRIORITY DEBT
 ────────────────────           ──────────────────────         ───────────────────
  JSON DB Scale Limit            Unauthenticated API            Direct Memory Reads
  Blocking Event Loop            Coupled DI Containers          Single-File Dashboards
```

---

### Technical Debt Directory

#### 1. JSON Database Scaling Constraints
* **Evidence**: Core database operations in `/server/db.ts` load, parse, and stringify the entire `app_db.json` file on every read or write.
* **Downstream Impact**: As the enterprise state expands, stringifying large JSON arrays blocks the single-threaded Node.js event-loop. This will cause HTTP request response latencies to spike.
* **Priority**: `High`
* **Suggested Fix**: Migrate to Google Cloud Firestore or relational PostgreSQL (Cloud SQL). Use asynchronous streaming cursors and indexes.

#### 2. Synchronous Render Thread Blockage
* **Evidence**: Video rendering tasks inside the `publishing-worker` run FFmpeg subprocesses within the main Node.js parent runtime.
* **Downstream Impact**: Heavy FFmpeg rendering cycles consume excessive CPU resources on the parent container, causing concurrent API requests on port 3000 to timeout.
* **Priority**: `High`
* **Suggested Fix**: Delegate rendering tasks to isolated Node.js `worker_threads` or offload processing to external serverless tasks (e.g. Google Cloud Run Jobs).

#### 3. Unauthenticated Telemetry Routes
* **Evidence**: Monitoring routers in `/server/core/eaos/monitoring-routes.ts` expose `/system/runtimes` and `/system/runtime/health` without validation middleware.
* **Downstream Impact**: Any public internet actor can query active hardware usage metrics, heap sizes, and process names of the application.
* **Priority**: `Medium`
* **Suggested Fix**: Write security middleware inside `/server/security.ts` to inspect requests for a signature header containing an encrypted system token.

#### 4. Inline DI Container Registry
* **Evidence**: `CompanyBrainKernel.ts` contains hardcoded registration lines for all 23 runtimes rather than loading them dynamically from a configuration directory.
* **Downstream Impact**: Adding or removing modules requires editing the core kernel file, violating the open-closed SOLID principle.
* **Priority**: `Medium`
* **Suggested Fix**: Implement a dynamic module loader that scans the `/server/modules/` directory for config manifests at startup and auto-registers them.

---

### Dependencies
Mitigating technical debt inside the core repository layer must proceed in sequence, ensuring that the database cutover is completed BEFORE refactoring the service registry.

---

### Current Status
* **Debt Registry Compilation**: `DONE`
* **Impact Audit**: `DONE` (Priorities aligned with Phase 3 sprint schedules)

---

### Future Status
* **Automated Lint Rules Checking for Debt Patterns**: `PLANNED`
* **Continuous Integration Code Quality Alerts**: `PLANNED`

---

### Technical Notes
The linter checks do not emit errors for architectural debt. To maintain visibility, these items must remain recorded in this file and audited during regular sprint retrospectives.

---

### Risk
* **Premature Refactoring**: Attempting to solve all technical debt simultaneously can introduce regression bugs and break backward compatibility. We prioritize the storage migration as it represents the single highest risk boundary.

---

### Roadmap
* **COMPLETED**: Audited codebase and registered primary technical debt.
* **CURRENT**: Sustaining complete technical debt log.
* **NEXT**: Writing database migration files to resolve scale limits.
* **FUTURE**: Fully containerized, isolated microservices topology.
