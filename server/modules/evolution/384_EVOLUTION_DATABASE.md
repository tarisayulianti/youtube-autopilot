# 384 Evolution Database Specification

The database utilizes Map structures supporting transactional writes and historical rollbacks.

## 1. Evolution Candidate (`EvolutionCandidate`)

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique identifier (e.g., `evo-cand-001`) |
| `target` | `string` | System component targeted for evolution |
| `mutationType` | `string` | Mutation category (e.g., Parameter, Strategy) |
| `title` | `string` | Concise description of changes |
| `originalConfig` | `Record` | Initial system configuration |
| `mutatedConfig` | `Record` | Optimized target configuration |
| `status` | `string` | Status machine tag |
| `confidenceScore`| `number` | Confidence of success (0-100) |

## 2. Evolution Simulation (`EvolutionSimulation`)

- `id`: unique simulator key.
- `candidateId`: associated candidate reference.
- `expectedKPI`: expected growth lift (percentage).
- `expectedRevenue`: expected dollar lift.
- `expectedRisk`: potential system risk percentage.
