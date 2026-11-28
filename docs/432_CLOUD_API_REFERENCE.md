# 432 — Master Cloud REST API Reference

All endpoints return standardized JSON:
```json
{
  "success": boolean,
  "data": object | array | null,
  "error": object | null
}
```

## Endpoint Matrix

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/cloud` | Returns master cloud dashboard state |
| `GET` | `/api/cloud/health` | Returns cloud health report & score |
| `POST` | `/api/cloud/deploy` | Triggers a release deployment |
| `POST` | `/api/cloud/rollback` | Rollbacks a release deployment |
| `POST` | `/api/cloud/failover` | Triggers cross-region failover drill |
| `POST` | `/api/cloud/backups` | Triggers a full-system backup |
| `POST` | `/api/cloud/dr/simulate` | Runs a disaster recovery simulation |
| `GET` | `/api/cloud/dockerfile` | Generates production Dockerfile |
| `GET` | `/api/cloud/k8s-manifests` | Generates Kubernetes YAML manifests |
