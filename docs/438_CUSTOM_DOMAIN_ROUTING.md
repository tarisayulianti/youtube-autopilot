# 438 — Custom Domain Routing & Automated SSL Specification

## CNAME & TXT DNS Validation
Customers pointing a custom domain (e.g., `ceo.acmeglobal.com`) to the platform set:
- **CNAME Record**: Point to `anycast.autonomousceo.ai`
- **TXT Record**: `_autonomousceo-challenge.ceo.acmeglobal.com` = `<tenant-id-verification-hash>`

## TLS/SSL Automation Pipeline
1. `custom-domain-engine.ts` performs DNS lookup to confirm CNAME and TXT challenge match.
2. `ssl-engine.ts` initiates Let's Encrypt / Cloudflare Edge ACME certificate request.
3. Automated TLS 1.3 certificate issued and attached to Anycast Edge CDN.
4. Auto-renewal managed by `onboarding-runtime.ts` 30 days prior to expiration.
