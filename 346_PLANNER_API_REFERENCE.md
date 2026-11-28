# 346 - Autonomous Planner REST API Reference

All routes are mounted under `/api/planning/*`.

---

### 1. Health & Statistics
- **GET `/api/planning/health`**
  - Returns calculated brain intelligence indicators.
- **GET `/api/planning/metrics`**
  - Returns cumulative totals of completed, failed, and replanned nodes.

---

### 2. Goal & Mission Dispatch
- **GET `/api/planning/goals`**
  - Fetches complete active goal structures.
- **POST `/api/planning/goals`**
  - Creates a new custom node in the tree.
- **POST `/api/planning/goals/:id/decompose`**
  - Decomposes the targeted goal into subgoals.
- **POST `/api/planning/goals/:id/dispatch`**
  - Dispatches leaf TASK nodes directly to the Agent Orchestrator.
- **POST `/api/planning/mission`**
  - Launches a new vision mission, auto-decomposing and enqueuing tasks.

---

### 3. Reasoning & Causal
- **GET `/api/planning/reasoning`**
  - Lists reasoning steps.
- **POST `/api/planning/reasoning`**
  - appends a new logical step.
- **GET `/api/planning/causal`**
  - Fetches the active cause-effect graph.

---

### 4. Verification, Reflection, and Critic
- **POST `/api/planning/verification`**
  - Emits PASS, WARNING, or FAIL audits for tasks.
- **POST `/api/planning/reflection`**
  - Compares expected vs actual, generating learning metadata.
- **POST `/api/planning/critic`**
  - Performs independent review quality grading. Triggers replanning if quality score is poor.
