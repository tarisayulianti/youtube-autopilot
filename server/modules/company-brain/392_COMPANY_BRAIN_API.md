# 392 Company Brain API Specification

Endpoints are mapped under the `/api/brain` prefix.

### 1. `GET /api/brain`
Retrieves consolidated Company Brain datasets including context, reasoning chain, memory logs, and health statuses.

### 2. `GET /api/brain/context`
Exposes the Global Company Context.

### 3. `GET /api/brain/status`
Exposes system health and synchronization check diagnostics.

### 4. `GET /api/brain/reasoning`
Exposes the chronological reasoning chain thoughts.

### 5. `GET /api/brain/strategy`
Exposes specific strategic and mission alignments.

### 6. `GET /api/brain/health`
Returns system integrity, uptime metrics, and node sync ratios.
