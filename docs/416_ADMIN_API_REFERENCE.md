# 416 — Master Enterprise Admin API Reference

All endpoints return standardized JSON objects:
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
| `GET` | `/api/admin` | Returns master administration dashboard aggregator |
| `GET` | `/api/admin/organizations` | Lists all platform organizations |
| `GET` | `/api/admin/organizations/:id` | Returns organization profile, workspaces, and members |
| `PUT` | `/api/admin/organizations/:id` | Updates organization properties |
| `POST` | `/api/admin/organizations/:id/freeze` | Freezes organization access |
| `POST` | `/api/admin/organizations/:id/archive` | Archives organization |
| `POST` | `/api/admin/organizations/:id/restore` | Restores archived organization |
| `GET` | `/api/admin/tenants` | Lists all SaaS tenants |
| `POST` | `/api/admin/tenants` | Provisions a new SaaS tenant |
| `POST` | `/api/admin/tenants/:tenantId/suspend` | Suspends a SaaS tenant |
| `POST` | `/api/admin/tenants/:tenantId/reactivate` | Reactivates a suspended tenant |
| `POST` | `/api/admin/tenants/:tenantId/clone` | Clones a SaaS tenant |
| `POST` | `/api/admin/tenants/:tenantId/merge` | Merges source tenant into target tenant |
| `POST` | `/api/admin/tenants/:tenantId/split` | Splits tenant into new tenant entity |
| `GET` | `/api/admin/customers` | Searches and lists customer account records |
| `POST` | `/api/admin/customers/:id/reset-mfa` | Resets MFA challenge for customer |
| `POST` | `/api/admin/customers/:id/reset-sessions` | Revokes customer sessions |
| `POST` | `/api/admin/customers/:id/reset-api-keys` | Revokes customer API keys |
| `GET` | `/api/admin/licenses` | Lists all enterprise licenses |
| `POST` | `/api/admin/licenses` | Generates a new enterprise license key |
| `POST` | `/api/admin/licenses/:id/revoke` | Revokes an enterprise license |
| `GET` | `/api/admin/billing` | Retrieves all platform invoices |
| `POST` | `/api/admin/billing/manual-invoice` | Issues a manual operator invoice |
| `POST` | `/api/admin/billing/refund` | Processes an invoice refund |
| `GET` | `/api/admin/support` | Lists support tickets in queue |
| `POST` | `/api/admin/support/:id/assign` | Assigns support ticket to engineer |
| `POST` | `/api/admin/support/:id/priority` | Escalates support ticket priority |
| `POST` | `/api/admin/support/:id/resolve` | Resolves support ticket |
| `GET` | `/api/admin/announcements` | Lists system announcements |
| `POST` | `/api/admin/announcements` | Creates a new system announcement |
| `POST` | `/api/admin/announcements/:id/toggle` | Toggles announcement active state |
| `GET` | `/api/admin/maintenance` | Lists maintenance windows |
| `POST` | `/api/admin/maintenance` | Schedules a maintenance window |
| `POST` | `/api/admin/maintenance/:id/activate` | Activates maintenance window |
| `GET` | `/api/admin/health` | Returns platform health status report |
| `GET` | `/api/admin/audit` | Retrieves operator audit trail entries |
