# 396 Tenant Model Specification

## Supported Tenant Models
1. **Single Tenant:** Dedicated instance and physical isolation for high-security enterprise clients.
2. **Multi Tenant:** Logically partitioned workspace environment with shared runtime compute.
3. **Enterprise Tenant:** Hybrid multi-region deployment with customized SLAs and priority worker queues.
4. **Internal Tenant:** First-party organizational tenant for internal R&D and Company Brain operations.
5. **Partner Tenant:** External agency / partner tenant with delegated permissions.

## Tenant Isolation Boundary
- Every request carries `x-tenant-id` header or query context.
- Database access is partitioned at the tenant level.
- Cross-tenant data leakage is strictly prevented via `TenantContextManager.assertTenantAccess()`.
