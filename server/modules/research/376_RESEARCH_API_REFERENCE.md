# 376 Research API Reference Guide

All API routes are exposed securely under the `/api/research` prefix.

### 1. `GET /api/research`
Retrieves compiled research metrics along with the full list of discovered items.

### 2. `GET /api/research/search?query=val`
Executes search filters across crawled title, snippet, and category fields.

### 3. `POST /api/research/discover`
Queues a new keyword or topic target for crawlers.
- Body parameters: `{ query: string, source: string, priority: "HIGH" | "MEDIUM" | "LOW" }`

### 4. `GET /api/research/history`
Exposes system-wide audit logs tracking crawler triggers, validation outcomes, and rank adjustments.

### 5. `POST /api/research/rank`
Manually boots and scales priority weights for a specific node.
- Body parameters: `{ itemId: string }`

### 6. `POST /api/research/knowledge`
Forces manual graph sync for a validated item, creating a node in the Enterprise Knowledge Graph.
- Body parameters: `{ itemId: string }`

### 7. `GET /api/research/health`
Returns runtime thread metrics, warning logs, and component diagnostics.
