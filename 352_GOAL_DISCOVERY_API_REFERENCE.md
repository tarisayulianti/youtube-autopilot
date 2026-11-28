# 352 - Autonomous Goal Discovery API Reference

All routes are mounted under `/api/goals/*`.

---

### 1. Health & Statistics
- **GET `/api/goals/health`**
  - Returns engine status, scan coverage rates, and cumulative metrics.

---

### 2. Scanning & Core Discovery
- **POST `/api/goals/discover`**
  - Manually invokes a complete discovery scan tick across all engines.
- **GET `/api/goals/opportunities`**
  - Fetches currently registered opportunities.
- **GET `/api/goals/threats`**
  - Fetches current threats.

---

### 3. Candidate Goal Lifecycles
- **GET `/api/goals/candidates`**
  - Fetches the active list of generated candidate goals.
- **POST `/api/goals/candidates/:id/approve`**
  - Approves a candidate goal and automatically dispatches it into the Planning Engine.

---

### 4. Simulations & Forecasts
- **POST `/api/goals/simulate`**
  - Runs predictive feasibility simulation for a custom goal.
- **GET `/api/goals/simulations`**
  - Fetches historical simulation records.
- **POST `/api/goals/compare-strategies`**
  - Initiates a tournament comparison between custom strategies.
- **GET `/api/goals/strategies`**
  - Lists ranked strategies.
- **GET `/api/goals/forecasts`**
  - Returns 5-horizon future forecasting data.
- **GET `/api/goals/scenarios`**
  - Returns modeled business scenarios.
