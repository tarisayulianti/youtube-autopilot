# Supabase Enterprise Connector Guide

This guide details the integration architecture, mathematical models, and data synchronization pathways for the Supabase Enterprise Connector.

---

## 1. System Integration Flow

```
[Supabase API] ──(HTTP JSON)──► [Supabase Service]
                                      │
                           [Resilient Middleware]
                            ├─ Local Cache (TTL)
                            ├─ Retry Policy
                            ├─ Circuit Breaker
                            └─ Rate Limiter
                                      │
                                      ▼
                             [Supabase Normalizer]
                                      │
                                      ▼
                            [Standardized Entity]
                                      │
                                      ▼
                               [Telemetry Bus]
                                      │
                                      ▼
                             [Enterprise State]
```

---

## 2. Dynamic Rate Limiting & Refills

The rate-limiting model relies on a token-bucket algorithm:
- Max bucket capacity: 5 tokens.
- Refill frequency: 10 tokens/sec.
- Formula: $\text{Tokens}_{\text{new}} = \min(\text{MaxTokens}, \text{Tokens}_{\text{old}} + \Delta t \times \text{RefillRate})$

---

## 3. Deployment Configuration

Set these environment variables inside your `.env` file to activate production-mode data pipelines:
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```
Jika tidak diisi, connector MENOLAK sinkronisasi: endpoint `/status` dan `/sync` mengembalikan **503 `CONNECTOR_NOT_CONFIGURED`** beserta daftar kredensial yang hilang (perbaikan 28 Nov 2026). Tidak ada lagi mode simulasi yang mengarang metrik. Dengan kredensial asli, connector ini memvalidasi kredensial lalu mengembalikan **501** — pengambilan metrik belum diimplementasikan (butuh Management API).
