# 368 Knowledge Graph Schema Spec

The Knowledge Graph schemas enforce uniform types for graph entities and relationship models.

## 1. Node Schema Entity Model (`GraphNode`)

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique identifier (e.g. `node-goal-16982`) |
| `type` | `NodeType` | Domain categorizations (e.g. `Goal`, `Agent`, `Video`) |
| `label` | `string` | Human-readable label / name |
| `properties` | `Record<string, any>` | Dynamic dynamic metadata |
| `confidence` | `number` | Confidence rating (1 to 100) |
| `freshness` | `number` | Time decay score (1 to 100) |
| `importance` | `number` | Priority weighting (1 to 100) |
| `version` | `number` | Incremental revision version counter |
| `createdAt` | `string` | Generation timestamp |
| `updatedAt` | `string` | Modification timestamp |

## 2. Relationship Edge Model (`GraphRelationship`)

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique relationship ID |
| `sourceId` | `string` | Source entity ID |
| `targetId` | `string` | Target entity ID |
| `type` | `RelationshipType` | Edge relation type (e.g. `USES`, `OPTIMIZES`) |
| `weight` | `number` | Correlation coefficient (0.1 to 1.0) |
| `properties` | `Record<string, any>` | Edge custom metadata |
| `createdAt` | `string` | Establishment timestamp |
