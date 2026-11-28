# 445 — Identity Provider Model & Configuration

## 1. Subsystem Overview
The Identity Provider Model defines how external corporate directory services are represented, stored, and verified in the platform's multi-tenant database. It supports enterprise-scale integrations, including SAML 2.0 single sign-on metadata, OpenID Connect client credentials, and automated SCIM user synchronization.

---

## 2. Database Schema Representation

While stored in high-performance state layers, the model is fully compliant with standard SQL and schema specifications:

### 2.1 IdentityProviderConfig
Represents a configured external IdP connected to a specific tenant:

```typescript
export interface IdentityProviderConfig {
  id: string;                // Unique IdP Identifier (e.g., idp-okta-abc123)
  tenantId: string;          // Isolation key mapping to corporate tenant
  name: string;              // Human-readable provider name (e.g., Okta Enterprise SSO)
  type: 'okta' | 'entra' | 'google' | 'saml_generic' | 'oidc_generic';
  status: 'active' | 'suspended' | 'pending';
  protocol: 'SAML 2.0' | 'OIDC';
  issuerUrl: string;         // Trust authority endpoint
  clientOrEntityId: string;  // Trust identifier (SAML EntityID or OIDC ClientID)
  ssoUrl: string;            // Single Sign-On ACS endpoint
  usersSyncedCount: number;  // Metric: total synced identities
  lastSyncedAt: string;      // Last SCIM/Directory sync timestamp
}
```

### 2.2 Relational Model Entity Fields

| Field Name | Data Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(64)` | `PRIMARY KEY` | Unique ID of the connection |
| `tenant_id` | `VARCHAR(64)` | `FOREIGN KEY` | Tenant owner identifier (enforces strict isolation) |
| `name` | `VARCHAR(128)` | `NOT NULL` | Descriptive name of the IdP integration |
| `type` | `VARCHAR(32)` | `NOT NULL` | Identity engine provider backend engine |
| `status` | `VARCHAR(32)` | `DEFAULT 'active'`| Controls toggle state of the IdP federation |
| `protocol` | `VARCHAR(16)` | `NOT NULL` | `SAML 2.0` or `OIDC` single sign-on standard |
| `issuer_url` | `TEXT` | `NOT NULL` | Issuer URI for verifying incoming claims / signatures |
| `client_or_entity_id` | `TEXT` | `NOT NULL` | Trust audience restriction parameter |
| `sso_url` | `TEXT` | `NOT NULL` | Redirection or entry point destination |
| `users_synced_count` | `INTEGER` | `DEFAULT 0` | Synced counts from SCIM or synchronization worker |
| `last_synced_at` | `TIMESTAMP` | `NULLABLE` | Sync timestamp metadata |

---

## 3. Protocol Configuration & Verification

### 3.1 SAML 2.0 Identity Assertion Validation
To verify assertions signed by the IdP, the system validates:
1.  **Audience Restriction**: Ensures the assertion is intended for `https://auth.autonomousceo.ai/saml/${tenantId}/acs`.
2.  **Signature Verification**: The XML assertion signature must match the registered public X.509 certificate.
3.  **Timestamp Skew**: Enforces a strict maximum 5-minute skew on the assertion's validity window.

### 3.2 OIDC Discovery Compliance
For OIDC generic providers, the system dynamically queries `.well-known/openid-configuration` to negotiate:
*   Authorization endpoint
*   Token issuance endpoint
*   JSON Web Key Sets (JWKS) URL for JWT verification
*   Supported grant types (`code`, `implicit`)
