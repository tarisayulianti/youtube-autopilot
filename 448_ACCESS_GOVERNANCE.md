# 448 — Access Governance & Policy Engine

## 1. Subsystem Overview
The platform enforces hierarchical corporate governance using a comprehensive hybrid model merging **Role-Based Access Control (RBAC)**, **Attribute-Based Access Control (ABAC)**, and **Policy-Based Access Control (PBAC)**. This ensures that every action—whether initiated by a CEO, an automated agent, or a temporary operator—is strictly verified against structured corporate policies.

---

## 2. Policy Hybrid Evaluation Architecture

### 2.1 RBAC (Role-Based Access Control)
Determines fundamental permissions based on structural roles in the enterprise directory:
*   `CEO`: Broad authority across all systems, including executive decision override.
*   `CTO`: System and deployment administration authority.
*   `SRE`: Incident remediation and deployment maintenance permissions.
*   `Developer`: Engineering, workflow assembly, and code integration rights.

### 2.2 ABAC (Attribute-Based Access Control)
Evaluates context-specific rules before granting authorization:
*   **Time Windows**: Restricts non-critical changes to business hours.
*   **Network Source**: Checks if origin IP falls within the corporate CIDR range.
*   **MFA Status**: Demands verified MFA state for high-privilege operations.

### 2.3 PBAC (Policy-Based Access Control)
Implements natural or logical assertions configured as governance policies:

```typescript
export interface PolicyRule {
  id: string;               // Unique Policy ID
  name: string;             // Human-readable Policy Title (e.g., SRE Infrastructure Policy)
  effect: 'ALLOW' | 'DENY'; // Intent
  roles: string[];          // Affected roles (supports '*' wildcard)
  resources: string[];      // Target REST API paths or system nodes
  actions: string[];        // Specific actions ('read', 'write', 'deploy')
  conditions?: Record<string, any>; // Optional contextual ABAC assertions
}
```

---

## 3. Just-In-Time (JIT) Privilege Escalation

To minimize standard attack vectors, users and service accounts do not hold permanent administrative credentials. Instead, high-risk access is authorized via **Just-In-Time (JIT)** elevation:

```
+-----------------------------------------------------------------------------+
|                      SRE NEEDS EMERGENCY PRODUCTIONS ACCESS                 |
+-----------------------------------------------------------------------------+
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                    REQUEST JIT ESCALATION WITH JUSTIFICATION                |
|                    (api/identity/access/jit POST Request)                   |
+-----------------------------------------------------------------------------+
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                     AUTOMATED EXECUTIVE ENGINE EVALUATION                   |
|              (Verifies context, logs reason, issues approval signature)      |
+-----------------------------------------------------------------------------+
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                     TEMPORARY ROLES / CREDENTIALS APPLIED                   |
|                    (Strictly bound to a session expiry timer)                |
+-----------------------------------------------------------------------------+
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                      DAEMON AUTOMATICALLY EXPIRES GRANTS                    |
|                (IdentityRuntime revokes grant on session expiry)             |
+-----------------------------------------------------------------------------+
```

### JIT Privilege Record Schema
```typescript
export interface JitAccessGrant {
  id: string;
  userId: string;
  tenantId: string;
  elevatedRole: string;       // Elevated privilege role target
  reason: string;             // Documented operational context
  approvedBy: string;         // Trust authority approval signature
  expiresAt: string;          // Hard expiration timestamp
  active: boolean;            // Session active status
}
```
---

## 4. Immutable Logging Verification
Every policy decision—including normal matches, access denials, challenges, and dynamic JIT grant actions—is immediately committed to the **Immutable Audit Logging Subsystem**. This prevents session manipulation and guarantees absolute compliance for auditing bodies.
