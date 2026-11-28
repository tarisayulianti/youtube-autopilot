# Security Blueprint
## Platform Security Architecture, Authentication, and Threat Containment Model

---

### Overview
This document outlines the security blueprint of the platform. It defines how we protect sensitive enterprise resources, manage Google OAuth tokens, enforce multi-tenant isolation, and secure APIs.

---

### Security Bounds & Threat Contaminations

```
    [Public Internet]
            │
 ───────────┼─────────── (Secure API Proxy Boundary / TLS SSL)
            ▼
    [Express Gateway] (server.ts / Express Security Headers)
            │
            ├─► Auth Middleware (inspects JWT/OAuth signatures)
            │
            ├─► Tenant Isolation (filters data queries by Tenant ID)
            │
            ▼
    [System Kernel Core] (Secure Local Environment Memory)
```

---

### Core Security Controls

#### 1. Authentication & JWT Lifecycle
* **Protocol**: Users authenticate using OAuth 2.0 PKCE flow.
* **Tokens**: JWT access tokens are signed on the server using an environment-provided secret key (`JWT_SECRET`).
* **Storage**: In-browser client tokens are stored in secure, HttpOnly, SameSite=Strict cookies to prevent cross-site scripting (XSS) extraction.

#### 2. Google OAuth Token Safety
* **Encryption**: Third-party Google OAuth 2.0 access and refresh tokens are encrypted before writing to disk using **AES-256-GCM** (via Node's native `crypto` library).
* **Decryption**: Tokens are decrypted inside memory only during direct connector API calls.

#### 3. Tenant Isolation Protocol
* **Logic**: The multi-tenant engine enforces strict resource boundaries.
* **Queries**: Every data request is intercepted by tenant validation middleware, appending an explicit `tenantId` parameter to all JSON repository queries. Data from one tenant can never bleed to another.

#### 4. Secrets Management
* **Variables**: Sensitive secrets (API keys, OAuth client credentials, JWT signing keys) are parsed from environment variables (`.env`).
* **Rule**: Secrets are strictly prohibited from being written to codebase files or outputting to diagnostic log traces.

---

### Security Configuration Spec

| Target Resource | Protocol / Mechanism | Verification Method | Security State |
| :--- | :--- | :--- | :---: |
| **API Keys** | Server Env Variables | Loaded at runtime via Node process | `DONE` |
| **User Authentication** | OAuth 2.0 PKCE / JWT | HttpOnly Cookie Validation | `DONE` |
| **OAuth Token Store** | Native `crypto` AES-256-GCM | Salt & IV Verification | `DONE` |
| **Tenant Resources** | Tenant Middleware | Strict `tenantId` query injection | `DONE` |
| **Cloud Secrets (Future)** | Google Cloud Secret Manager | Direct IAM-based API Calls | `PLANNED` |
| **State Encryption (Future)** | KMS Key Rotation | Continuous envelope encryption | `FUTURE` |

---

### Current Security Gaps
* **Public Telemetry Route**: `/system/runtimes` and `/system/runtime/health` endpoints are unauthenticated in development mode.
* **Local Secrets Store**: Cryptographic keys are loaded from `.env` files rather than dynamic KMS secrets managers.

---

### Technical Notes
The security middleware implements custom security headers (Helmet) which disable inline scripts and enforce strict Content Security Policies (CSP).

---

### Risk
* **Key Compromise**: If the server's `JWT_SECRET` is compromised, all user sessions can be impersonated. (Mitigated by setting up daily automatic key rotation schedules in the future).

---

### Roadmap
* **COMPLETED**: Enforced HTTPS rules, local encryption layers, and strict cookie isolation.
* **CURRENT**: Maintaining credentials isolation.
* **NEXT**: Setting up Google Cloud Secret Manager integration.
* **FUTURE**: Zero-trust identity federation based on SCIM guidelines.
