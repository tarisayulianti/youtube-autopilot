# 398 SaaS API Reference

All REST endpoints return standardized JSON:
```json
{
  "success": boolean,
  "data": object | array | null,
  "error": object | null
}
```

## Endpoints Summary
- `GET /api/saas` - SaaS platform overview and status
- `GET /api/saas/health` - Health metrics and isolation check
- `GET /api/tenants` - List tenants
- `GET /api/tenants/:id` - Tenant detail & isolation verification
- `POST /api/tenants` - Provision new tenant
- `PATCH /api/tenants/:id/status` - Update tenant status
- `GET /api/organizations` - List organizations
- `GET /api/organizations/:id` - Get organization tree
- `POST /api/organizations` - Create organization
- `GET /api/workspaces` - List workspaces
- `POST /api/workspaces` - Create workspace
- `POST /api/workspaces/:id/clone` - Clone workspace
- `POST /api/workspaces/:id/archive` - Archive workspace
- `POST /api/workspaces/:id/restore` - Restore workspace
- `POST /api/workspaces/import` - Import workspace
- `GET /api/workspaces/:id/export` - Export workspace
- `POST /api/workspaces/:id/snapshot` - Create snapshot
- `POST /api/workspaces/:id/template` - Make workspace template
- `GET /api/quota` - Quota status
- `POST /api/quota/consume` - Consume quota metric
- `GET /api/usage` - Usage summary (Daily, Weekly, Monthly, Yearly, Lifetime)
- `POST /api/usage/record` - Record batch usage
- `GET /api/audit` - List immutable audit logs
