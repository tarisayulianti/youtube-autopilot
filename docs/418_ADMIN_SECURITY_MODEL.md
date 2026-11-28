# 418 — Master Enterprise Admin Security Model

## Security Architecture

1. **Role-Based Access Control (RBAC)**:
   - Only operators with `SUPER_ADMIN`, `PLATFORM_OPERATOR`, or `SUPPORT_LEAD` roles can access `/api/admin/*` routes.
   - Separate from Customer Portal roles (`owner`, `admin`, `member`, `viewer`).

2. **Immutable Audit Vault**:
   - Every state-changing operator action triggers `AdminAuditEntry` logging.
   - Logs store operator ID, operator email, timestamp, IP address, action code, target type, target ID, and JSON change payload.

3. **Data Loss & Isolation Protections**:
   - Operator destructive actions (freeze, suspend, ban) are soft state flags (`status = 'suspended' / 'archived'`).
   - Customer Portal and SaaS Core databases are accessed via domain engines without direct raw SQL/JSON mutation.
