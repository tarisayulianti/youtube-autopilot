# 17_RUNTIME_METRICS.md
## Enterprise Runtime Node.js Performance & Heartbeat Architecture

---

### Executive Summary
This document specifies the background heartbeat collection service (`server/core/runtime/heartbeat.ts`) operating on a 30-second interval cycle. The service monitors Node.js process health, CPU microsecond consumption, heap utilization, event loop latency, and queue depths.

---

### Process Metrics Inventory

| Metric | Target SLA / Nominal Range | Metric Extraction Method | Alerting Condition |
|---|---|---|---|
| **Process Uptime** | Continuous (no unexpected restarts) | `process.uptime()` | Unexpected process crash |
| **User CPU Time** | < 80% process load | `process.cpuUsage().user` | Sustained spikes > 90% |
| **System CPU Time** | < 20% system overhead | `process.cpuUsage().system` | Sustained spikes > 50% |
| **Heap Used** | < 250 MB | `process.memoryUsage().heapUsed` | Heap used > 80% heap total |
| **Heap Total** | < 512 MB | `process.memoryUsage().heapTotal` | Memory growth leak pattern |
| **RSS (Resident Set)** | < 350 MB | `process.memoryUsage().rss` | Container memory limit approaching |
| **Event Loop Delay** | < 10 ms | `setImmediate()` cycle duration | Delay > 50 ms (event loop lag) |
| **Queue Depth** | < 50 items | `TelemetryBus` pending queue length | Depth > 500 items |
| **Active Running Jobs** | 1 – 5 concurrent jobs | Scheduler job queue observer | Stalled job count > 10 |
| **Open REST Requests** | Dependent on load | Express request tracker | Unclosed requests > 100 |

---

### Heartbeat Lifecycle & Reporting
- **Cycle Frequency**: Every 30 seconds.
- **Collector Location**: `server/core/runtime/heartbeat.ts`.
- **API Endpoint**: `GET /api/runtime/metrics`.
