# Google Analytics 4 (GA4) Enterprise Connector Guide

This guide details the integration architecture, mathematical models, and data synchronization pathways for the GA4 Enterprise Connector.

---

## 1. System Integration Flow

```
[Google Analytics 4 API] ──(HTTP JSON)──► [GA4 Service]
                                              │
                                   [Resilient Middleware]
                                    ├─ Local Cache (TTL)
                                    ├─ Retry Policy
                                    ├─ Circuit Breaker
                                    └─ Rate Limiter
                                              │
                                              ▼
                                     [GA4 Normalizer]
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
GA4_PROPERTY_ID=your-ga4-property-id
GA4_API_KEY=your-ga4-api-key
```
Jika tidak diisi, connector MENOLAK sinkronisasi: endpoint `/status` dan `/sync` mengembalikan **503 `CONNECTOR_NOT_CONFIGURED`** beserta daftar kredensial yang hilang (perbaikan 28 Nov 2026). Tidak ada lagi mode simulasi yang mengarang metrik. Dengan kredensial asli, connector ini memanggil API Google Analytics 4 secara langsung (butuh token OAuth — API key sebagai Bearer ditolak Google).
