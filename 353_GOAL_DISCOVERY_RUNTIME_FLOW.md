# 353 - Goal Discovery Runtime Flow

This document outlines the sequential step-by-step background scanning threads and dispatch pipelines.

## Discovery & Simulation Runtime Cycle

```
                     ┌───────────────────────────┐
                     │   Start server / Boot     │
                     └─────────────┬─────────────┘
                                   │
                                   ▼
                     ┌───────────────────────────┐
                     │ Initialize Discovery Loop │
                     └─────────────┬─────────────┘
                                   │
                                   ▼
                     ┌───────────────────────────┐
                     │  Trigger 10s Scanners Tick │◄───────────────┐
                     └─────────────┬─────────────┘                │
                                   │                              │
                                   ├──────────────────────────────┤ (Continuous)
                                   ▼                              │
                     ┌───────────────────────────┐                │
                     │  Opps & Threats Aggregation│               │
                     └─────────────┬─────────────┘                │
                                   │                              │
                                   ▼                              │
                     ┌───────────────────────────┐                │
                     │ Candidate Goal Generation │                │
                     └─────────────┬─────────────┘                │
                                   │                              │
                                   ▼                              │
                     ┌───────────────────────────┐                │
                     │   Weigh & Prioritize      │────────────────┘
                     └─────────────┬─────────────┘
                                   │
                                   ▼ (Human/Agent Approval)
                     ┌───────────────────────────┐
                     │ Approve & Dispatch Goal   │
                     └─────────────┬─────────────┘
                                   │
                                   ▼
                     ┌───────────────────────────┐
                     │ Inject Mission Node into  │
                     │   Planning Engine DB      │
                     └───────────────────────────┘
```

The runtime loops asynchronously in a dedicated, non-blocking background thread, preserving 100% thread safety for operational transactions.
