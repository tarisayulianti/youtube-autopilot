# 339 - Agent Runtime Model

This document specifies the execution pipelines, priority-aware scheduling behaviors, and supervisor heartbeat sweep cycles.

## Task Lifecycle States

A task progresses through several well-defined phases:

```
    [ PENDING ] ──(Enqueue)──> [ QUEUED ] ──(Routing Strategy)──> [ ASSIGNED ]
                                                                       │
                                                                  (Execute)
                                                                       │
    [ COMPLETED ] <──(Success)── [ RUNNING ] <───────(Retry)───────────▼
          │                                                       [ FAILED ]
          ▼                                                            │
    (Archived Ledger)                                              (Escalate)
                                                                       │
                                                                       ▼
                                                              [ CIRCUIT_BREAKER ]
```

## Supervisor Sweep Protocol

The **Agent Supervisor** runs on a non-blocking background thread interval:
1. **Heartbeat Verification**: Checks agent health parameters and simulation variables.
2. **Crashed Detection**: If an agent's health degrades to `CRITICAL`, it transitions to `FAILED`.
3. **Auto Recovery**: Trigger a restart on the registry to restore status to `IDLE` after simulating cold-start routines.
