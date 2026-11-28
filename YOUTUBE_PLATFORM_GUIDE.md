> **KOREKSI — 28 Nov 2026:** Klaim kesiapan produksi, skor, dan sertifikasi di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026. Audit menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6); semuanya sudah diperbaiki dan terverifikasi per 28 Nov 2026. Namun skor dan sertifikasi di dokumen ini TIDAK PERNAH diukur dengan metode yang bisa direproduksi dan BUKAN bukti siap produksi. Jangan jadikan dokumen ini sebagai bukti kesiapan produksi.

---

# YouTube Intelligence Platform Integration Guide

This guide outlines the integration architecture of the YouTube Intelligence Platform on top of the Google Workspace Enterprise Connector SDK. Klaim 'production-ready' dan 'validated' DITARIK (lihat koreksi di atas).

---

## 1. System Topology & Data Flow

The platform enforces a unidirectional, non-bypassing telemetry synchronization pipeline. No components are permitted to mutate the global state directly.

```
                  ┌────────────────────────────────────────┐
                  │          Google OAuth Server           │
                  └───────────────────┬────────────────────┘
                                      │ Exchange & Rotation
                                      ▼
                  ┌────────────────────────────────────────┐
                  │       Google Session / Token DB        │
                  └───────────────────┬────────────────────┘
                                      │ Shared Credentials
                                      ▼
                  ┌────────────────────────────────────────┐
                  │      YouTube Data & Analytics API      │
                  └───────────────────┬────────────────────┘
                                      │ Ingest
                                      ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        Enterprise Connector SDK                        │
│                                                                        │
│  ┌───────────────────────┐                  ┌───────────────────────┐  │
│  │ GoogleIdentityConnect │                  │   YouTubeConnector    │  │
│  └───────────────────────┘                  └───────────┬───────────┘  │
└─────────────────────────────────────────────────────────┼──────────────┘
                                                          │ Raw JSON
                                                          ▼
                  ┌────────────────────────────────────────┐
                  │         Enterprise Telemetry Bus       │
                  │  (Quality Audits, Clock Drift check)   │
                  └───────────────────┬────────────────────┘
                                      │ Structured Envelope
                                      ▼
                  ┌────────────────────────────────────────┐
                  │        Canonical normalizer            │
                  │     (maps to VIDEO_PERFORMANCE)        │
                  └───────────────────┬────────────────────┘
                                      │ Normalized Entity
                                      ▼
                  ┌────────────────────────────────────────┐
                  │         Enterprise State Sync          │
                  └───────────────────┬────────────────────┘
                                      │ Atomic Merge
                                      ▼
                  ┌────────────────────────────────────────┐
                  │            EnterpriseState             │
                  │         (Monthly views, MRR)           │
                  └───────────────────┬────────────────────┘
                                      │ Live Push
                                      ▼
                  ┌────────────────────────────────────────┐
                  │     Executive Dashboard / CEO AI       │
                  └────────────────────────────────────────┘
```

---

## 2. YouTubeConnector Specifications

The `YouTubeConnector` is registered with the central `ConnectorRegistry` under ID `youtube-performance` and extends `BaseConnector`.

### Structural Architecture

*   **SDK Base Class:** `BaseConnector` (`/server/connectors/core/connector-base.ts`)
*   **Registration Key:** `youtube-performance`
*   **Version:** `1.0.0`
*   **Capabilities:** `[Capability.READ_ONLY]`
*   **Frequency:** `MINUTE_15` (15-minute polling loop)

### Lifecycle Operations

1.  **`connect()` / `disconnect()`:** Subscribes to the active Google credential session and updates connection state trackers.
2.  **`authenticate()`:** Decrypts Google tokens and validates scopes (`youtube.readonly`, `yt-analytics.readonly`).
3.  **`refresh()`:** Rotates access tokens using the shared secure Google OAuth Token rotation flow.
4.  **`fetchRaw()`:** Sequentially queries YouTube Data API v3 and YouTube Analytics API v2.
5.  **`normalize()`:** Translates raw analytics numbers to match `VIDEO_PERFORMANCE` structural specifications.
6.  **`validate()`:** Confirms correctness of metric calculations (views, watchTime, CTR, subscriber gains).

---

## 3. Telemetry Normalization

Raw responses are normalized into a canonical `StandardNormalizedEntity` matching `EntityType.VIDEO_PERFORMANCE` (angka pada contoh JSON di bawah adalah ilustrasi, bukan data nyata):

```json
{
  "views": 184500,
  "watchTimeHours": 12500,
  "subscribersGained": 154200,
  "revenue": 830.25,
  "timestamp": "2026-07-02T10:41:00.000Z"
}
```

The normalized entity merges into `EnterpriseState` using the following bindings:

```typescript
nextState.marketing.channels.youtubeTotalViews30d = payload.views;
nextState.marketing.channels.youtubeWatchTimeHours30d = payload.watchTimeHours;
nextState.marketing.channels.youtubeSubscriberCount = payload.subscribersGained;
nextState.finance.revenue.monthlyRecurringRevenueMRR += payload.estimatedRevenueUsd;
```

---

## 4. Multi-Tenant Sync Coexistence

*   **Credential Reuse:** Reuses credentials from `GoogleSession` dynamically, eliminating duplicate OAuth redirects.
*   **Sandbox Fallback:** If client keys are absent, falls back to structural mocks dynamically, keeping live charts active.
*   **Concurrency Safeties:** Enforces scheduler-level locks (`isExecuting`) to prevent concurrent thread overrides.
