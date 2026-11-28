# 421 — Master Enterprise API Gateway Model

## Overview
The API Gateway serves as the single ingress policy enforcement point for all external requests to `/api/v1/*` and `/api/platform/*`.

## Policy Pipeline

1. **Versioning Normalization**:
   - Inspects `X-API-Version` header. Resolves to `v1`, `v2`, or `latest`.
   - Injects deprecation warnings if applicable.

2. **Authentication & Token Validation**:
   - Inspects `Authorization: Bearer <key>` or `x-api-key: <key>`.
   - Validates prefix matching, active status, and non-expiration.

3. **Scope Enforcement**:
   - Evaluates key scopes against target route rules (e.g., `execute:agents`, `read:analytics`).

4. **Multi-Tier Rate Limiting**:
   - Checks Global RPM (50,000 max).
   - Checks Key RPM (1,000 default).
   - Checks Burst Ceiling (50 requests/sec).
   - Injects standard HTTP headers (`X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`).

5. **Analytics Ingestion**:
   - Asynchronously logs endpoint, status code, response time, and consumer IP to metric storage.
