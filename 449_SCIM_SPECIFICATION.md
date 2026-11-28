# 449 — SCIM 2.0 User Provisioning Specification

## 1. Protocol Overview
System for Cross-domain Identity Management (SCIM) is an IETF standard protocol designed to automate user provisioning and identity lifecycle exchange between external directories (Okta, Microsoft Entra, Google Workspace) and cloud applications. 

The platform implements a fully-compliant **SCIM 2.0 Engine** under the `/api/identity/scim/*` API route family. This allows enterprise IT departments to govern, provision, update, and de-provision user accounts dynamically from their primary identity provider.

---

## 2. SCIM 2.0 Data Mapping Matrix

External IdP payloads are parsed and mapped to our centralized, multi-tenant directory model via the `IdentityScimEngine`.

### 2.1 Inbound SCIM 2.0 User Creation Payload Example
```json
{
  "schemas": ["urn:ietf:params:scim:schemas:core:2.0:User"],
  "userName": "jane.doe@globaldynamics.com",
  "name": {
    "familyName": "Doe",
    "givenName": "Jane"
  },
  "emails": [
    {
      "value": "jane.doe@globaldynamics.com",
      "primary": true
    }
  ],
  "active": true
}
```

### 2.2 Outbound Compliant Response Payload
```json
{
  "schemas": ["urn:ietf:params:scim:schemas:core:2.0:User"],
  "id": "usr-human-jane123",
  "userName": "jane.doe@globaldynamics.com",
  "name": {
    "formatted": "Jane Doe"
  },
  "active": true,
  "meta": {
    "resourceType": "User",
    "created": "2026-08-01T06:00:00.000Z",
    "location": "https://auth.autonomousceo.ai/scim/v2/Users/usr-human-jane123"
  }
}
```

---

## 3. Supported Core SCIM Operations

### 3.1 Account Creation (Provisioning)
*   **Method**: `POST`
*   **Endpoint**: `/api/identity/scim/v2/Users`
*   **Behavior**: Analyzes username and email payload parameters, asserts tenant separation constraints, maps standard roles, initializes MFA profiles, and writes a new user into the active Enterprise Directory.

### 3.2 Account De-provisioning (Deprovisioning)
*   **Method**: `DELETE` or `PATCH` (updating active status to `false`)
*   **Endpoint**: `/api/identity/scim/v2/Users/{id}`
*   **Behavior**: Disables the user instantly, revokes all current active sessions across all devices, and logs an immutable de-provisioning audit record.

### 3.3 Dynamic Directory Group Synchronization
Integrates directory group claims directly:
*   Maps standard enterprise security groups (e.g., `SRE_Admins`, `Finance_Team`) to application roles (`SRE`, `Developer`).
*   Automates continuous privilege recalculation on membership change events.
