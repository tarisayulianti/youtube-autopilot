# GSC Enterprise Connector Audit Ledger

This audit document details the security model, cryptographic posture, and compliance mechanisms of the Google Search Console (GSC) Enterprise Connector.

---

## 1. Security Architecture

- **Token Protection**: Access keys and site URLs are loaded from secured environment configurations (`process.env.GSC_API_KEY`, `process.env.GSC_SITE_URL`).
- **Isolation Boundaries**: Executes on distinct, standalone sub-routes under `/api/connectors/google-search-console/` to restrict surface area exposure.
- **Sanitized Payloads**: Inputs are recursively checked via standard security validators to prevent command injection, prototype pollution, or memory overflow attacks.

---

## 2. Threat Vector Assessment

| Threat Vector | Severity | Mitigation Strategy | Status |
|---|---|---|---|
| **API Spoofing / Replay** | High | All requests must carry cryptographic correlation headers and trace IDs. | **ACTIVE** |
| **Cascade API Dependency Failures** | Medium | Managed Circuit Breakers trip after 3 failures to isolate client connections. | **ACTIVE** |
| **Credential Expiry** | Low | Tidak ada rotasi token otomatis; token kedaluwarsa ditolak 401 + `reauthRequired`, pengguna login ulang (K6). | **TIDAK ADA (alur rotasi tidak ada)** |

---

## 3. Operational Integrity Audits

- **Clock Drift**: Watches synchronization time offsets relative to network references to prevent temporal poisoning.
- **Payload Schema Validation**: Skema payload divalidasi (zod, T7) di endpoint utama; tidak ada jaminan nol exception — klaim "guarantees zero" ditarik 28 Nov 2026.
