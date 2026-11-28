# 338 - Agent Registry Model

This document outlines the data schemas and registry model governing the active AI Agent Grid.

## Core Data Schema

An agent's record encapsulates its credentials, operational status, metric profiles, and current task assignment.

```json
{
  "agentId": "string",
  "name": "string",
  "role": "string",
  "status": "IDLE | BUSY | PAUSED | FAILED | RECOVERING | RESTARTING",
  "health": "HEALTHY | DEGRADED | CRITICAL",
  "load": 0,
  "priority": "LOW | MEDIUM | HIGH | EMERGENCY",
  "successRate": 98.5,
  "reliability": 99.2,
  "capabilities": ["string"],
  "averageRuntimeMs": 1500,
  "currentTask": "string | undefined"
}
```

## Seed Inventory (20 Multi-Agent Identities)

We seed the grid with 20 specialized operators covering all major facets of autonomous business management:

1. **agent-ceo**: Master coordinator and override authority.
2. **agent-executive**: Daily operations planner.
3. **agent-business**: Revenue and competitor metrics compiler.
4. **agent-strategy**: Strategic plan evaluator.
5. **agent-reality**: Predictive validation filter.
6. **agent-causal**: Root cause analysis engine.
7. **agent-planner**: Milestone generator.
8. **agent-doctrine**: Strategic doctrine policy alignment checker.
9. **agent-policy**: Operational constraints monitor.
10. **agent-portfolio**: Capital allocation checker.
11. **agent-audit**: System integrity auditor.
12. **agent-memory**: Shared vector context compiler.
13. **agent-experiment**: Multi-variant experimentation operator.
14. **agent-revenue**: Financial metrics and pipeline compiler.
15. **agent-media**: Video asset rendering orchestrator.
16. **agent-render**: Automated video generation supervisor.
17. **agent-voice**: Text-to-speech transcription operator.
18. **agent-thumbnail**: Graphic design conflict arbitrator.
19. **agent-seo**: Keyword relevancy optimization optimizer.
20. **agent-publisher**: Multi-channel distribution pipeline publisher.
