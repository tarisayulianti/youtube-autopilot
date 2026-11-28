> **KOREKSI — 29 Nov 2026:** Klaim skor, persentase, status "CERTIFIED" / "100% ..." / "GO-LIVE", dan angka kinerja (uptime, latensi, MRR, skor) di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026 dan TIDAK PERNAH diukur dengan metode yang bisa direproduksi. Audit 28 Nov 2026 menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6). Jangan jadikan dokumen ini sebagai bukti kesiapan produksi, kualitas, atau kinerja. Klaim individual yang sudah dikoreksi ditandai "belum terverifikasi" / "belum terukur" / "contoh" di tempatnya.

---

# SPRINT C6.2 — CENTRAL METRICS ENGINE SPECIFICATION

**Document Reference:** `287_METRICS_MODEL.md`  
**Sprint ID:** C6.2 — Production Observability & Reliability Platform  
**Certification Status:** BELUM TERVERIFIKASI (klaim lama: "belum terverifikasi (klaim lama: "100% PRODUCTION-RUNNING") & CERTIFIED")  
**Timestamp:** 2026-07-30T02:15:00.000Z  

---

## 1. Executive Summary

The Central Metrics Engine (`/server/core/observability/metrics-engine.ts`) aggregates real-time hardware, network, job queue, worker utilization, latency, and throughput metrics.

---

## 2. API Schema Specification (`GET /api/metrics`)

```json
{
  "success": true,
  "data": {
    "timestamp": "2026-07-30T02:15:00.000Z",
    "http": {
      "requestsPerSec": 14.2,
      "totalRequests": 14280,
      "errorRatePercentage": 0.3,
      "averageLatencyMs": 38.5
    },
    "latency": {
      "apiAvgMs": 38.5,
      "schedulerLatencyMs": 12.0,
      "queueWaitTimeMs": 145.0
    },
    "queues": {
      "activeJobs": 3,
      "queuedJobs": 1,
      "completedJobs": 284,
      "failedJobs": 2,
      "retryCount": 5,
      "queueDepth": 4
    },
    "workers": {
      "totalWorkers": 4,
      "activeWorkers": 2,
      "utilizationPercentage": 50.0
    },
    "durations": {
      "renderDurationAvgSec": 42.8,
      "uploadDurationAvgSec": 18.2,
      "aiGenerationDurationAvgSec": 3.4
    },
    "systemResources": {
      "cpuUsagePercentage": 18.4,
      "memoryUsagePercentage": 38.2,
      "memoryFreeMb": 2048,
      "memoryTotalMb": 4096,
      "diskUsagePercentage": 24.5,
      "networkThroughputMbps": 12.8
    }
  }
}
```

---

## 3. Metric Definitions

- **Requests / Sec:** Sliding 60-second window throughput calculation.
- **Queue Depth:** Total number of unassigned jobs waiting in memory/disk queue.
- **Worker Utilization:** Proportion of available worker threads actively executing jobs.
- **Network Throughput:** Inbound and outbound bandwidth utilization measured in Mbps.
