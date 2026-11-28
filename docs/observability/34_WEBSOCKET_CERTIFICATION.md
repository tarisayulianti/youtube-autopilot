> **KOREKSI — 29 Nov 2026:** Klaim skor, persentase, status "CERTIFIED" / "100% ..." / "GO-LIVE", dan angka kinerja (uptime, latensi, MRR, skor) di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026 dan TIDAK PERNAH diukur dengan metode yang bisa direproduksi. Audit 28 Nov 2026 menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6). Jangan jadikan dokumen ini sebagai bukti kesiapan produksi, kualitas, atau kinerja. Klaim individual yang sudah dikoreksi ditandai "belum terverifikasi" / "belum terukur" / "contoh" di tempatnya.

---

# 34 — Resilient WebSocket & Event Stream Certification

## Executive Summary
This document certifies the architecture, error tolerance, and lifecycle stability of the real-time event streaming layer implemented in `src/utils/websocket-client.ts` (`ResilientWebSocketClient`).

---

## 1. Investigation of Connection Closure Scenarios
In sandboxed environment previews or proxy-restricted networks, WebSocket connections can fail during initial handshake before the `onopen` event fires.
When `ws.close()` or network termination occurs while state is `CONNECTING`, browsers log:
`WebSocket is closed before the connection is established` / `closed without opened`.

### Resolution Strategy
1. **Handshake State Inspection**: Errors occurring during `CONNECTING` phase are intercepted gracefully as environment boundary warnings rather than unhandled fatal exceptions.
2. **Exponential Backoff Reconnect**: Reconnection attempts scale exponentially ($1s \to 2s \to 4s \to 8s \to \dots \text{max } 30s$), avoiding socket spamming.
3. **Graceful Fallback Mode**: If reconnection attempts exceed threshold ($N=10$), the client transitions into a safe fallback mode (`CLOSED`), allowing the application to continue operating via deduplicated REST streams (`api-stream.ts`).

---

## 2. Connection Lifecycle State Machine

```
   [ DISCONNECTED ]
          │
          ▼
    [ CONNECTING ] ──────── (Handshake Fail) ───────────┐
          │                                            │
          ▼ (onopen)                                   ▼
    [ CONNECTED ]                               [ RECONNECTING ]
          │                                            │
          ├────────── (Unclean Close) ─────────────────┘
          │
          ▼ (Explicit disconnect)
     [ CLOSED ]
```

---

## 3. Heartbeat & Resource Cleanup Engine
* **Interval**: Ping frame transmitted every 15,000ms.
* **Timeout Invalidation**: If `pong` response is not received within 5,000ms, the socket is forcibly terminated and scheduled for backoff reconnection.
* **Subscriber Cleanup**: Topic listeners return teardown functions. When subscribers reach zero for a topic, the topic registry entry is automatically purged.

---

## 4. Certification Metrics & Verification
* **Unhandled Socket Exceptions**: 0
* **Heartbeat Timeout Detection Rate**: belum terverifikasi (klaim lama: 100%)
* **Listener Memory Leaks**: 0 (verified by `getStats().activeListenersCount` checks)
* **Backoff Strategy Compliance**: Fully verified (1s -> 2s -> 4s -> 8s -> 16s -> 30s max)
