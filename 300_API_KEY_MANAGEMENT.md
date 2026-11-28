# SPRINT C6.3 — API KEY CREDENTIAL MANAGEMENT SPECIFICATION

**Document Reference:** `300_API_KEY_MANAGEMENT.md`  
**Sprint ID:** C6.3 — Production Security, Governance & Compliance Platform  
**Implementation File:** `/server/core/security/api-key-manager.ts`  

---

## 1. Features

- **Granular Scopes:** Assigns specific `SecurityPermission` scopes to each API key.
- **Quota Enforcements:** Tracks rate limits (requests/min) and monthly quota limits.
- **Secure Prefixes:** Only stores secret hashes; exposes masked prefixes (`pk_live_...`).
- **Instant Revocation:** Allows immediate key revocation in emergency scenarios.

---

## 2. API Endpoints

- **GET `/api/security/api-keys`**: Lists active API keys and current month usage stats.
- **POST `/api/security/api-keys`**: Generates a new API key with custom name, scopes, and quota.
- **POST `/api/security/api-keys/:id/revoke`**: Revokes the specified API key.
