# Runtime Registry
## Background Daemon and Operational Thread Registry

---

### Overview
This document catalogs every managed background runtime executing within the EAOS v2 micro-kernel. All runtimes are wrapped inside the `LegacyRuntimeAdapter` and actively monitored by the `RuntimeSupervisor` for zero-downtime operations.

---

### Supervisor Topology & Life-Cycle

```
         +─────────────────────────────────────────+
         |           Runtime Supervisor            |
         +─────────────────────────────────────────+
           │                   │                 │
           ▼ (Monitor)         ▼ (Monitor)       ▼ (Monitor)
   +───────────────+   +───────────────+   +───────────────+
   |  Runtime 01   |   |  Runtime 02   |   |  Runtime 03   |
   +───────────────+   +───────────────+   +───────────────+
   |  Heartbeat    |   |  Heartbeat    |   |  Heartbeat    |
   |  Uptime       |   |  Uptime       |   |  Uptime       |
   |  Restarts     |   |  Restarts     |   |  Restarts     |
   +───────────────+   +───────────────+   +───────────────+
```

---

### System-Wide Life Cycle Constants
* **Startup Order**: Sequence in which the `CompanyBrainKernel` boots runtimes. Cognitive/Core modules boot first, followed by SaaS/Operations.
* **Shutdown Order**: Reverse of startup order, guaranteeing graceful termination.
* **Heartbeat Frequency**: Standardized at once every **5,000 milliseconds**.
* **Timeout Threshold**: **15,000 milliseconds** (Heartbeat Interval + Tolerance).
* **Supervision Checker**: Active evaluation occurs on a continuous loop every **5,000 milliseconds**.

---

### Registered Runtime Matrix

| Runtime ID | Module Owner | Version | Startup Seq | Shutdown Seq | Supervisor Target | Recovery Strategy | Status |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- | :---: |
| **`publishing-worker`** | YouTube | 2.1.0 | 1 | 23 | Yes | Auto-restart on heartbeat timeout | `DONE` |
| **`scheduler-engine`** | YouTube | 2.1.0 | 2 | 22 | Yes | Auto-restart on heartbeat timeout | `DONE` |
| **`agent-supervisor`** | Agent Orchestrator | 2.2.0 | 3 | 21 | Yes | Automated supervisor respawn | `DONE` |
| **`agent-runtime`** | Agent Orchestrator | 2.2.0 | 4 | 20 | Yes | Automated supervisor respawn | `DONE` |
| **`planner-runtime`** | Planning | 2.0.0 | 5 | 19 | Yes | Automated supervisor respawn | `DONE` |
| **`goal-discovery`** | Goal Discovery | 2.0.0 | 6 | 18 | Yes | Automated supervisor respawn | `DONE` |
| **`execution-runtime`** | Execution | 2.0.0 | 7 | 17 | Yes | Automated supervisor respawn | `DONE` |
| **`optimization-runtime`**| Optimization | 2.0.0 | 8 | 16 | Yes | Automated supervisor respawn | `DONE` |
| **`graph-runtime`** | Knowledge Graph | 2.0.0 | 9 | 15 | Yes | Restart with Graph recovery | `DONE` |
| **`research-runtime`** | Research | 2.0.0 | 10 | 14 | Yes | Automated supervisor respawn | `DONE` |
| **`evolution-runtime`** | Evolution | 2.0.0 | 11 | 13 | Yes | Automated supervisor respawn | `DONE` |
| **`company-brain`** | Company Brain | 2.5.0 | 12 | 12 | Yes | Critical Failover Recovery | `DONE` |
| **`saas-runtime`** | SaaS | 2.0.0 | 13 | 11 | Yes | Standard Auto-restart | `DONE` |
| **`billing-runtime`** | Billing | 2.0.0 | 14 | 10 | Yes | High-priority alerting & restart | `DONE` |
| **`customer-runtime`** | Customer Portal | 2.0.0 | 15 | 9 | Yes | Standard Auto-restart | `DONE` |
| **`admin-runtime`** | Admin Platform | 2.0.0 | 16 | 8 | Yes | Standard Auto-restart | `DONE` |
| **`api-runtime`** | API Platform | 2.0.0 | 17 | 7 | Yes | Automated supervisor respawn | `DONE` |
| **`deployment-runtime`**| Cloud Platform | 2.0.0 | 18 | 6 | Yes | Rollback & Auto-restart | `DONE` |
| **`onboarding-runtime`**| Tenant Onboarding| 2.0.0 | 19 | 5 | Yes | Clean workspace state & restart | `DONE` |
| **`identity-runtime`** | Identity | 2.0.0 | 20 | 4 | Yes | Active session preservation | `DONE` |
| **`operations-runtime`**| Operations Center| 2.0.0 | 21 | 3 | Yes | High-priority self-healing | `DONE` |
| **`certification-runtime`**| Production Cert. | 2.0.0 | 22 | 2 | Yes | Safe mode restart | `DONE` |
| **`release-runtime`** | Release | 2.0.0 | 23 | 1 | Yes | Clean local checkout & restart | `DONE` |

---

### Dependencies
* **Kernel Link**: Every runtime depends on the `CompanyBrainKernel` class during the boot phase. No runtime starts itself.
* **Telemetry Sync**: Heartbeats rely directly on `process.memoryUsage()` to fetch precise heap footprint metrics during execution.

---

### Current Status
* **Supervised Enrolment**: `DONE` (All 23 adapters are active)
* **Crash Diagnostics API**: `DONE` (Returns failure logs and restarts count via `/system/runtimes`)

---

### Future Status
* **Isolated Multi-Process Clusters**: `PLANNED`
* **CPU Throttle Protection policies**: `PLANNED`

---

### Technical Notes
The `RuntimeSupervisor` health check loop leverages `setImmediate()` when triggering self-healing recovery pipelines. This design prevents blocking the Node.js event-loop during recovery scripts.

---

### Risk
* **Cascading Failures**: A bug inside a shared core repository may cause all 23 runtimes to crash simultaneously. The supervisor is configured to back off retry frequencies if a runtime crashes more than 5 consecutive times in a 60-second window.

---

### Roadmap
* **COMPLETED**: Registry schema and adaptive mapping of 23 legacy components.
* **CURRENT**: Actively testing recovery retry thresholds.
* **NEXT**: Adding standard alerts integrations (Slack, PagerDuty).
* **FUTURE**: Thread pools separation using Node `worker_threads` for isolated executions.
