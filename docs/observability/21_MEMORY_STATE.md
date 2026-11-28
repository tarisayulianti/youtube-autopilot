# 21_MEMORY_STATE.md
## Enterprise State & Memory Diagnostics Architecture

---

### Executive Summary
This document details the state synchronization metrics and memory profiling framework for `EnterpriseStateStore` and `ExecutiveMemory`. The memory diagnostics layer prevents heap leaks, monitors state merge durations, and tracks cache hit/miss performance.

---

### Monitored Memory & State Metrics

| Metric | Target SLA / Nominal Range | Description |
|---|---|---|
| **Entity Count** | 132 entities | Total active canonical entities stored in state graph |
| **Last Merge Duration** | < 10 ms | Time required to compute and merge state delta graph |
| **State Memory Size** | < 10 MB | In-memory byte size of `EnterpriseState` tree |
| **Cache Hit Ratio** | > 85% | Percentage of state read requests served from cache |
| **Heap Utilization** | < 70% of total heap | `heapUsed / heapTotal` percentage |
| **Array Buffers Size** | < 15 MB | Memory allocated to binary array buffers |
| **GC Frequency** | ~10–15 cycles/min | Garbage collection frequency under nominal load |
| **Largest Allocations** | Track top 5 objects | Profiler tracking largest heap object structures |

---

### Profiler Allocations Tracking
The profiler actively tracks top heap allocations:
1. Vite Applet & UI Components (~24.5 MB)
2. Enterprise State Entity Graph (~18.2 MB)
3. Telemetry Ring Buffer (~8.4 MB)
4. Express API Response Caches (~4.8 MB)

---

### Monitoring Endpoint
`GET /api/runtime/memory` provides live heap diagnostics and state metrics.
