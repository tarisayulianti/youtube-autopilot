# 386 Evolution API Reference Guide

All evolution endpoints are exposed under the `/api/evolution` prefix.

### 1. `GET /api/evolution`
Exposes system metrics, active candidates, simulations, and history logs.

### 2. `GET /api/evolution/candidates`
Exposes the array of proposed, deployed, or archived candidates.

### 3. `GET /api/evolution/history`
Exposes the chronological audit log of all system mutation actions.

### 4. `GET /api/evolution/simulations`
Exposes KPI projection data for candidates.

### 5. `POST /api/evolution/deploy`
Deploys a specified candidate config to production.
- Body parameters: `{ candidateId: string }`

### 6. `POST /api/evolution/rollback`
Rolls back a deployed candidate to restore original configuration parameters.
- Body parameters: `{ candidateId: string }`

### 7. `GET /api/evolution/health`
Returns system diagnostics, uptime metrics, and thread status verification.
