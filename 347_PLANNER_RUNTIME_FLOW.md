# 347 - Planner Runtime Flow

This document outlines the background execution threads and adaptive loop ticks.

## Adaptive Planning Runtime Cycle

```
                       ┌──────────────────────────┐
                       │   Deploy Vision Mission  │
                       └─────────────┬────────────┘
                                     │
                                     ▼
                       ┌──────────────────────────┐
                       │  Recursive Decomposition │
                       └─────────────┬────────────┘
                                     │
                                     ▼
                       ┌──────────────────────────┐
                       │  Dispatch Leaf Tasks to  │
                       │    Agent Orchestrator    │
                       └─────────────┬────────────┘
                                     │
                                     ▼
                       ┌──────────────────────────┐
                       │  Background Engine Tick  │◄────────────────┐
                       └─────────────┬────────────┘                 │
                                     │                              │
                                     ▼                              │
                       ┌──────────────────────────┐                 │
                       │    Verify Task Outcome   │                 │
                       └─────────────┬────────────┘                 │
                                     │                              │
                                     ▼                              │
                       ┌──────────────────────────┐                 │
                       │ Self-Reflection & Critic │                 │
                       └─────────────┬────────────┘                 │
                                     │                              │
                                     ├─────────────────┐            │
                                     │ (Score < 65)    │ (Score >= 65)
                                     ▼                 ▼            │
                       ┌──────────────────────────┐ ┌─────────────┐ │
                       │    Trigger Replanning    │ │ Mark Done   │─┘
                       └──────────────────────────┘ └─────────────┘
```

The loop runs on a non-blocking 6-second interval, evaluating node completions, compiling verifications, updating metrics, and invoking critics.
