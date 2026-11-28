# 337 - Agent Orchestration Architecture

This document outlines the system architecture for the Enterprise AI Agent Orchestration Platform, a coordination layer that sits above the Workflow Automation layer and below the Autonomous CEO.

## System Topology

```
                  ┌───────────────────────────────────────────┐
                  │          Autonomous CEO Engine            │
                  └─────────────────────┬─────────────────────┘
                                        │
                  ┌─────────────────────▼─────────────────────┐
                  │      Enterprise AI Agent Orchestrator      │
                  └──────────┬──────────────────────────┬─────┘
                             │                          │
  ┌──────────────────────────▼──────────┐    ┌──────────▼──────────────────────────┐
  │     Agent Registry & Discovery      │    │      Shared Context Memory          │
  └─────────────────────────────────────┘    └─────────────────────────────────────┘
                             │                          │
  ┌──────────────────────────▼──────────┐    ┌──────────▼──────────────────────────┐
  │       Task Dispatcher & Queue       │    │   Negotiation & Arbitration Gate   │
  └─────────────────────────────────────┘    └─────────────────────────────────────┘
                             │                          │
                  ┌──────────▼──────────────────────────▼─────┐
                  │          Workflow Automation Layer        │
                  └───────────────────────────────────────────┘
```

## Architectural Components

1. **Singleton Database State (`agent-db.ts`)**: Centralizes the in-memory operator ledger. Maintains real-time tracking of agents, tasks, consensus ballots, and inter-agent messages.
2. **Registry Manager (`agent-registry.ts`)**: Controls administrative lifecycles, and triggers agent reboot routines.
3. **Task Queue (`agent-queue.ts`)**: Handles priorities (`EMERGENCY` preemption triggers) for deterministic, fair execution.
4. **Dispatcher & Router (`agent-dispatcher.ts`, `agent-router.ts`)**: Directs payloads using Weighted, Least Loaded, Round Robin, or Broadcast strategies.
5. **Supervisor & Fault Handler (`agent-supervisor.ts`, `agent-failure-handler.ts`)**: Periodically sweeps the active operator grid, restarts crashed instances, and handles task retries or circuit-breaker escalations.
6. **Consensus & Negotiation Engine (`agent-consensus.ts`, `agent-negotiation.ts`, `agent-arbitration.ts`)**: Multi-agent consensus, structured voting, majority thresholds, and automated resolution paths.
