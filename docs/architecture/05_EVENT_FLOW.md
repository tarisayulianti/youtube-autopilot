# Event Flow
## System-Wide Synchronous & Asynchronous Event Pipelines

---

### Overview
The platform processes actions via two major paradigms: **Synchronous Client-Server Request-Response** and **Asynchronous Event-Driven Pub/Sub** powered by the EAOS v2 `EventBus`. This document outlines the explicit paths taken during execution.

---

### Architecture & Communication Patterns

#### 1. Synchronous Client Request-Response Flow
```
 [User UI Action]
        │
        ▼ (HTTP REST Call)
  Express Route (server.ts /api/*)
        │
        ▼ (Authorizes token & forwards)
  Business Service / Module
        │
        ▼ (Queries database)
  State Manager / Repository (db.ts)
        │
        ▼ (Updates JSON File)
    app_db.json
        │
        ▼ (Returns Standardized JSON)
 Express Controller Response
```

#### 2. Asynchronous Pub/Sub Telemetry Event Flow
```
 [External API Ingest] (e.g. YouTube webhook)
        │
        ▼
   Express Router
        │
        ▼
   Telemetry Connector (standardizes to entity)
        │
        ▼ (Publishes to EventBus)
   EventBus.publish('telemetry.ingested', StandardNormalizedEntity)
        │
 ┌──────┴──────────────────────┐
 ▼                             ▼
AgentOrchestrator             CompanyBrain (Audits metrics)
(Processes prompt content)    │
                               ▼ (Detects anomaly)
                              EventBus.publish('anomaly.detected', anomalyInfo)
                               │
                               ▼
                              Supervisor (Notifies operator)
```

---

### Detailed Event Flows

#### A. Kernel Lifecycle Events
* **`kernel.booting`**: Emitted when `CompanyBrainKernel.boot()` starts. Setup procedures initialize services.
* **`kernel.booted`**: Emitted when all 23 runtimes have successfully registered and started under the supervisor.
* **`kernel.shutdown`**: Emitted during server termination. Runtimes shut down in reverse order cleanly.

#### B. Runtime Supervisor Events
* **`runtime.registered`**: Emitted when a new daemon adaptation is loaded in the registry.
* **`runtime.heartbeat`**: Emitted on every 5,000ms heartbeat interval containing memory and CPU usage specs.
* **`runtime.failed`**: Emitted when a daemon fails to submit heartbeats beyond the 15,000ms tolerance threshold.
* **`runtime.restarted`**: Emitted when the supervisor's self-healing daemon successfully brings a failed runtime back online.

#### C. Asynchronous Worker Events
* **`worker.task.submitted`**: Emitted when a long-running CPU work (e.g. video rendering) is pushed into the `WorkerManager` queue.
* **`worker.task.started`**: Emitted when a free Virtual Thread Worker starts executing the assignment.
* **`worker.task.progress`**: Emitted periodically containing percent complete specs.
* **`worker.task.completed`**: Emitted upon completion containing result data pointers.
* **`worker.task.failed`**: Emitted if worker thread throws an unhandled exception.

---

### Dependencies
* **Core PubSub Engine**: All asynchronous flows rely on `/server/core/eaos/event-bus.ts`.
* **Standard Schemas**: Telemetry events rely on types defined within the `StandardNormalizedEntity` contracts.

---

### Current Status
* **Synchronous Flow Implementation**: `DONE` (Standardized JSON structures across all modules)
* **Asynchronous EventBus System**: `DONE` (Full Pub/Sub system fully operational)

---

### Future Status
* **WebSocket Real-time Client Streaming**: `PLANNED`
* **Event Broker Broker Integration (Redis/RabbitMQ)**: `PLANNED`

---

### Technical Notes
The `EventBus` maintains a chronological event replay buffer of **1,000 events** in memory. This allows recently registered services to replay previous system states and recover local states after a reboot.

---

### Risk
* **Memory Buffer Overflow**: If subscribers are slow, the replay buffer may accumulate large payloads, increasing the node heap footprint. (Mitigated by strict payload limitations and shallow-cloning models).

---

### Roadmap
* **COMPLETED**: Built and unified synchronous REST and asynchronous Pub/Sub event loops.
* **CURRENT**: Auditing the trace pathways of all 23 runtimes on the EventBus.
* **NEXT**: Implementing centralized trace logging with correlation IDs.
* **FUTURE**: Integrating Apache Kafka or RabbitMQ for persistent enterprise message queuing.
