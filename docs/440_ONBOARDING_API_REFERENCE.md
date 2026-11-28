# 440 — Tenant Onboarding & Lifecycle REST API Reference

All endpoints return standard JSON format:
```json
{
  "success": boolean,
  "data": object | array | null,
  "error": object | null
}
```

## Endpoints Summary

### Onboarding Operations (`/api/onboarding`)
- **`GET /api/onboarding/overview`**: Get platform onboarding state, health, tenants, and logs.
- **`POST /api/onboarding/provision`**: Execute zero-touch 11-step onboarding pipeline for a new customer.
- **`GET /api/onboarding/health`**: Get onboarding platform health diagnostics.

### Tenant Lifecycle Operations (`/api/tenant`)
- **`GET /api/tenant/list`**: List all customer tenants.
- **`POST /api/tenant/validate`**: Execute 17-point strict tenant isolation validation audit.
- **`POST /api/tenant/certify`**: Run production readiness certification evaluation.
- **`POST /api/tenant/suspend`**: Suspend tenant operations.
- **`POST /api/tenant/resume`**: Resume suspended tenant operations.
- **`POST /api/tenant/clone`**: Clone source tenant data and configuration to new tenant.
- **`POST /api/tenant/recover`**: Recover corrupted or isolated tenant state.
- **`POST /api/tenant/assign-roles`**: Assign Executive AI Agent roles to tenant.
- **`POST /api/tenant/workspace/provision`**: Provision additional isolated workspace in target region.
- **`POST /api/tenant/bootstrap/company`**: Bootstrap company operating modules.
- **`POST /api/tenant/bootstrap/ai`**: Bootstrap 14 Autonomous Executive AI Agents.
- **`POST /api/tenant/bootstrap/knowledge`**: Bootstrap Company Brain & Knowledge Graph.
- **`POST /api/tenant/domain/verify`**: Verify custom domain CNAME and TXT records.
- **`POST /api/tenant/ssl/issue`**: Issue TLS/SSL certificate for custom domain.
- **`POST /api/tenant/sso/configure`**: Configure Enterprise SSO (Microsoft Entra ID, Google, Okta, etc.).
