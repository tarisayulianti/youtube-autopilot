> **KOREKSI — 29 Nov 2026:** Klaim skor, persentase, status "CERTIFIED" / "100% ..." / "GO-LIVE", dan angka kinerja (uptime, latensi, MRR, skor) di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026 dan TIDAK PERNAH diukur dengan metode yang bisa direproduksi. Audit 28 Nov 2026 menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6). Jangan jadikan dokumen ini sebagai bukti kesiapan produksi, kualitas, atau kinerja. Klaim individual yang sudah dikoreksi ditandai "belum terverifikasi" / "belum terukur" / "contoh" di tempatnya.

---

# SPRINT C6.2 — ALERT ENGINE SPECIFICATION

**Document Reference:** `290_ALERT_ENGINE.md`  
**Sprint ID:** C6.2 — Production Observability & Reliability Platform  
**Certification Status:** BELUM TERVERIFIKASI (klaim lama: "belum terverifikasi (klaim lama: "100% PRODUCTION-RUNNING") & CERTIFIED")  
**Timestamp:** 2026-07-30T02:15:00.000Z  

---

## 1. Overview

The Production Alert Engine (`/server/core/observability/alert-engine.ts`) enforces automated rule checks against operational metrics and telemetry logs.

---

## 2. Production Alert Rules & Thresholds

| Rule ID | Rule Name | Trigger Condition | Severity | Subsystem |
|---|---|---|---|---|
| `RULE_01` | Upload Failure Guard | 2 consecutive chunk failures | `ERROR` | Publisher |
| `RULE_02` | Render Timeout | FFmpeg subprocess > 300s | `CRITICAL` | Render Engine |
| `RULE_03` | OAuth Expiration Watchdog | Access token expires in < 10m | `INFO` | Google Connector |
| `RULE_04` | Gemini Quota Guard | API quota utilization > 80% | `WARNING` | Content Factory |
| `RULE_05` | Memory Leak Guard | RAM consumption > 85% for 5m | `CRITICAL` | Worker / Node |
| `RULE_06` | Disk Full Guard | Disk usage > 90% | `CRITICAL` | Storage |
| `RULE_07` | Worker Stalled | Worker lock held > 120s with 0 progress | `ERROR` | Worker |
| `RULE_08` | Scheduler Stalled | Cron missed execution window by 60s | `WARNING` | Scheduler |
| `RULE_09` | Repeated Retries | Job retry count ≥ 3 | `WARNING` | Queue |
| `RULE_10` | Analytics Sync Failure | YouTube Analytics API returned 5xx | `WARNING` | Analytics |

---

## 3. API Management Endpoints

- `GET /api/alerts`
- `POST /api/alerts/:id/acknowledge`
- `POST /api/alerts/:id/resolve`
