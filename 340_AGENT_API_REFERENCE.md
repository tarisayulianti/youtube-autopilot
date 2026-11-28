# 340 - Agent API Reference

This document provides request/response contracts for the REST endpoints exposed by the AI Agent Orchestration API router.

All endpoints are mounted under `/api/agents` or `/api`.

---

### 1. Health & Telemetry
- **GET `/api/agents/health`**
  - Returns current health metrics (Overall Score, active, idle, busy, and failed agent counts).
- **GET `/api/agents/monitor`**
  - Compiles full real-time telemetry datasets including active queue sizes, consensus pools, active negotiations, and the last 15 history events.

---

### 2. Registry Management
- **GET `/api/agents/registry`**
  - Lists all 20 registered agents.
- **POST `/api/agents/registry/:agentId/pause`**
  - Suspends an agent.
- **POST `/api/agents/registry/:agentId/resume`**
  - Resumes a paused agent.
- **POST `/api/agents/registry/:agentId/restart`**
  - Triggers a hard reboot and health refresh for the specified agent.

---

### 3. Task Dispatcher & Queue
- **GET `/api/agents/queue`**
  - Retrieves all active task queues.
- **POST `/api/agents/dispatch`**
  - Enqueues and dispatches a new task.
  - **Body parameters**:
    ```json
    {
      "name": "Audit CTR parameters",
      "priority": "HIGH",
      "payload": {
        "requiredCapabilities": ["SEO_OPTIMIZATION"]
      }
    }
    ```

---

### 4. Consensus & Negotiation
- **GET `/api/agents/consensus`**
  - Lists all voting proposals.
- **POST `/api/agents/consensus`**
  - Spawns a new consensus voting poll.
- **POST `/api/agents/consensus/:id/override`**
  - Direct CEO veto/override decision force approval.
