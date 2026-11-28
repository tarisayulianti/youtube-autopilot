# 381 Experiment API Reference Guide

All experiment endpoints are mapped under the `/api/experiments` prefix.

### 1. `GET /api/experiments/state`
Retrieves all current hypotheses, active trials, safety events, and Category Q health metrics.

### 2. `POST /api/experiments/hypothesis`
Creates a new strategic hypothesis based on source telemetry.
- Body parameters: `{ source: string }`

### 3. `POST /api/experiments/design`
Generates a complete experiment layout (variants, sample targets, budget) from a hypothesis.
- Body parameters: `{ hypothesisId: string }`

### 4. `POST /api/experiments/start`
Activates proposed experiments, transitioning them to the 'Running' status.
- Body parameters: `{ experimentId: string }`

### 5. `POST /api/experiments/tick`
Simulates time progression for active experiments, compiling sample collections.
- Body parameters: `{ experimentId: string }`

### 6. `POST /api/experiments/kill`
Emergency kill switch that triggers immediate shutdown of active trials.
- Body parameters: `{ experimentId: string }`

### 7. `POST /api/experiments/promote`
Promotes successful completed experiments to memory nodes.
- Body parameters: `{ experimentId: string }`
