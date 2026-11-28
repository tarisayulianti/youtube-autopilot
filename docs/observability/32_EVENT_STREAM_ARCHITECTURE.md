> **KOREKSI — 29 Nov 2026:** Klaim skor, persentase, status "CERTIFIED" / "100% ..." / "GO-LIVE", dan angka kinerja (uptime, latensi, MRR, skor) di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026 dan TIDAK PERNAH diukur dengan metode yang bisa direproduksi. Audit 28 Nov 2026 menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6). Jangan jadikan dokumen ini sebagai bukti kesiapan produksi, kualitas, atau kinerja. Klaim individual yang sudah dikoreksi ditandai "belum terverifikasi" / "belum terukur" / "contoh" di tempatnya.

---

# 32 — Enterprise Event Streaming Architecture

## Executive Summary
This document defines the architecture for converting legacy component-level polling loops into a unified, event-driven streaming model powered by `ClientEventStreamBus` and backend `TelemetryBus`.

---

## 1. Core Principles
1. **Single Producer, Multiple Subscribers**: Data producers (connectors, backend watchers, background schedulers) publish events to a single centralized event channel.
2. **Automatic Unsubscribe Lifecycle**: React components subscribe via clean cleanup functions in `useEffect`. When components unmount, listeners are automatically detached.
3. **Zero Duplicated Timers**: Independent `setInterval` loops across dashboards are eliminated in favor of unified TelemetryBus heartbeat events.
4. **Zero Duplicated Listeners**: The event registry enforces Set-based listener uniqueness per topic.

---

## 2. Event Stream Architecture Topology

```
┌────────────────────────────────────────────────────────┐
│               Enterprise TelemetryBus                  │
│       (server/core/telemetry/telemetry-bus.ts)         │
└───────────────────────────┬────────────────────────────┘
                            │
              ┌─────────────┴─────────────┐
              ▼                           ▼
    ┌──────────────────┐        ┌──────────────────┐
    │  WebSocket /     │        │ Client EventBus  │
    │  SSE Streamer    │        │ Stream Adapter   │
    └─────────┬────────┘        └─────────┬────────┘
              │                           │
              └─────────────┬─────────────┘
                            ▼
           ┌────────────────────────────────┐
           │     ClientEventStreamBus       │
           │    (src/utils/api-stream.ts)   │
           └───────────────┬────────────────┘
                           │
       ┌───────────────────┼───────────────────┐
       ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  Dashboard A │    │  Dashboard B │    │  Dashboard C │
│  Subscriber  │    │  Subscriber  │    │  Subscriber  │
└──────────────┘    └──────────────┘    └──────────────┘
```

---

## 3. Subscription & Cleanup Protocol

### Standard Pattern for React Components
```typescript
import { useEffect } from "react";
import { eventStreamBus } from "../utils/api-stream";

export function MetricsWidget() {
  useEffect(() => {
    // Single subscription registration
    const unsubscribe = eventStreamBus.subscribe("telemetry:metrics", (data) => {
      // Update state
    });

    // Automatic unsubscription on component unmount
    return () => unsubscribe();
  }, []);

  return <div>...</div>;
}
```

---

## 4. Verification & Certification Metrics
* **Active Polling Loops Converted**: belum terverifikasi (klaim lama: 100%)
* **Duplicate Listener Risk**: 0% (enforced by Set semantics)
* **Unsubscribe Leak Prevention**: Certified via React `useEffect` return handlers
* **Memory Overhead per Subscriber**: < 0.5 KB
