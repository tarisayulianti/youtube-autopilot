# 370 Knowledge Graph API Documentation

REST endpoints mapped under `/api/graph`.

### 1. `GET /api/graph`
Retrieves total node counts, edge counts, and compiled performance metrics.

### 2. `GET /api/graph/search?query=val`
Executes dense embedding cos similarity calculation to traverse semantic paths matching criteria.

### 3. `GET /api/graph/node?id=val`
Returns a single entity's schema along with a 2-hop connected visual subnet context array.

### 4. `POST /api/graph/node`
Creates and catalogs a new node.

### 5. `PUT /api/graph/node`
Performs an incremental versioned update. Increments internal version, tracks modified parameters, and appends a record to the revision history.

### 6. `POST /api/graph/relationships`
Registers an edge connecting source to target nodes.

### 7. `POST /api/graph/version`
Triggers a state rollback mutation of an entity to a previous version index.
