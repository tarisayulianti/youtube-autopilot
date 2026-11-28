# 450 — Identity Platform API Reference

All Enterprise Identity and Access Governance APIs are hosted under `/api/identity/*` in accordance with standardized response formats. Every endpoint returns high-integrity structured JSON matching standard schema definitions:

```json
{
  "success": true,
  "data": { ... },
  "error": null
}
```

---

## 1. Directory & Registry Handlers

### 1.1 List Directory Users
*   **Method**: `GET`
*   **Endpoint**: `/api/identity/directory/users`
*   **Response Data**: Array of registered directory identities (humans, agents, and client service accounts).

### 1.2 Provision a User
*   **Method**: `POST`
*   **Endpoint**: `/api/identity/directory/users/create`
*   **Request Body**:
    ```json
    {
      "tenantId": "tenant-enterprise-001",
      "email": "user@domain.com",
      "fullName": "Name",
      "role": "Developer",
      "type": "human",
      "groups": ["General"]
    }
    ```
*   **Response Data**: Created `IdentityUser` object.

---

## 2. Federation & SSO Provider Connections

### 2.1 Register Federation Provider
*   **Method**: `POST`
*   **Endpoint**: `/api/identity/providers/register`
*   **Request Body**:
    ```json
    {
      "tenantId": "tenant-enterprise-001",
      "name": "Okta SSO Gateway",
      "type": "okta",
      "protocol": "SAML 2.0",
      "issuerUrl": "https://company.okta.com",
      "clientOrEntityId": "audience-id-123",
      "ssoUrl": "https://company.okta.com/sso"
    }
    ```
*   **Response Data**: Configured `IdentityProviderConfig` object.

---

## 3. Session Security Controls

### 3.1 Force Revoke Active Session
*   **Method**: `POST`
*   **Endpoint**: `/api/identity/sessions/revoke`
*   **Request Body**:
    ```json
    {
      "sessionId": "sess-abc1234",
      "tenantId": "tenant-enterprise-001"
    }
    ```
*   **Response Data**:
    ```json
    {
      "sessionId": "sess-abc1234",
      "revoked": true
    }
    ```

---

## 4. Contextual Risk & Zero Trust

### 4.1 Force Threat Assessment
*   **Method**: `POST`
*   **Endpoint**: `/api/identity/risk/evaluate`
*   **Request Body**:
    ```json
    {
      "userId": "usr-human-01",
      "tenantId": "tenant-enterprise-001",
      "ipAddress": "1.2.3.4",
      "userAgent": "Mozilla/5.0",
      "isImpossibleTravel": true
    }
    ```
*   **Response Data**: Evaluated threat risk score, recommendation, and factors.

### 4.2 Enforce Zero Trust Action
*   **Method**: `POST`
*   **Endpoint**: `/api/identity/zerotrust/enforce`
*   **Request Body**:
    ```json
    {
      "userId": "usr-human-01",
      "tenantId": "tenant-enterprise-001",
      "ipAddress": "1.2.3.4",
      "userAgent": "Mozilla/5.0",
      "action": "MUTATE_DATABASE"
    }
    ```
*   **Response Data**: Decision (`GRANTED`, `CHALLENGED`, `DENIED`) and rationale.

---

## 5. Governance & Escalation

### 5.1 Request Just-In-Time Privilege
*   **Method**: `POST`
*   **Endpoint**: `/api/identity/access/jit`
*   **Request Body**:
    ```json
    {
      "userId": "usr-human-01",
      "tenantId": "tenant-enterprise-001",
      "elevatedRole": "SYSTEM_ADMIN",
      "reason": "Production Database Maintenance",
      "durationMinutes": 60
    }
    ```
*   **Response Data**: Created active `JitAccessGrant` token configuration.
