# 476: Production Environment Configuration Blueprint
## Sprint C10 — Production Release

---

## 1. Core Environment Directory

This blueprint defines the locked environment parameters required for stable SaaS operations on the Google Cloud Run container runtime.

| Parameter Key | Purpose | Expected Value | Security Status |
| :--- | :--- | :--- | :--- |
| **NODE_ENV** | Runtime context | `production` | Public |
| **PORT** | Container binding port | `3000` | Public |
| **SESSION_SECRET** | User session cryptography | `[REDACTED_SECRET]` | Secure / Sealed |
| **GEMINI_API_KEY** | AI Module Token dispatcher | `[REDACTED_SECRET]` | Secure / Sealed |
| **DATABASE_URL** | Cloud SQL relational string | `[REDACTED_SECRET]` | Secure / Sealed |

---

## 2. Ingress & Routing Topology

External requests flow exclusively through an Nginx proxy layers operating on Port `3000`. WebSockets and long-lived server-sent events are fully supported.

---

## 3. Storage Volume Snapshot Policies

* **Postgres Databases:** Backup snapshot triggers occur hourly with an incremental backup retention window of thirty days.
* **Point-in-Time Recovery:** Supports rolling back state matrices to any 1-second interval with 0% data corruption rates.
