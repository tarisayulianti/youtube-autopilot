> **KOREKSI — 29 Nov 2026:** Klaim skor, persentase, status "CERTIFIED" / "100% ..." / "GO-LIVE", dan angka kinerja (uptime, latensi, MRR, skor) di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026 dan TIDAK PERNAH diukur dengan metode yang bisa direproduksi. Audit 28 Nov 2026 menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6). Jangan jadikan dokumen ini sebagai bukti kesiapan produksi, kualitas, atau kinerja. Klaim individual yang sudah dikoreksi ditandai "belum terverifikasi" / "belum terukur" / "contoh" di tempatnya.

---

# Background Publishing Worker Engine

## 1. Overview
The **Background Publishing Worker Engine** is the core execution driver of the Runtime Queue. Operating completely asynchronously and independently of the Express request-response loop, the worker guarantees reliable, chronological task execution. It continuously monitors the persistent queue database for new, waiting, or failed tasks, handles concurrent task execution via strict state locking, and logs comprehensive step-by-step diagnostic audits.

---

## 2. Process Architecture
```
                         +-----------------------------------+
                         |      Express Server Startup       |
                         +-----------------+-----------------+
                                           |
                                           v (startPublishingWorker)
                         +-----------------+-----------------+
                         |      Background Worker Thread     | <-------------------------+
                         +-----------------+-----------------+                           |
                                           |                                             |
                                           v (1-Second Polling Tick)                     |
                         +-----------------+-----------------+                           |
                         |      Query DB for Eligible Jobs   |                           |
                         |  (PENDING, WAITING, RETRYING)     |                           |
                         +-----------------+-----------------+                           |
                                           |                                             |
                                           |-- [No Jobs Eligible] -----------------------+
                                           |
                                           v [Eligible Jobs Found]
                         +-----------------+-----------------+
                         |  Select Task by Priority/Oldest   |
                         +-----------------+-----------------+
                                           |
                                           v (Acquire DB Task Lock)
                         +-----------------+-----------------+
                         |     status = RUNNING              |
                         |     workerId = worker-node-xxx    |
                         |     lockTimestamp = ISOString     |
                         +-----------------+-----------------+
                                           |
                                           v (Async Pipeline Execution)
                         +-----------------+-----------------+
                         |   executeTask(taskId) Pipeline    |
                         +-----------------------------------+
```

---

## 3. Polling Engine Properties
* **Polling Interval**: Exactly **1 second (1000 ms)**. This provides instant operational feedback on task dispatch while minimizing CPU overhead.
* **Concurrency Protection**: The worker is strictly **non-blocking** and implements an internal `isExecuting` flag alongside a persistent database-level lock to ensure that exactly **one task is processed at a time**.
* **Priority-Based Dispatch**: Eligible tasks are sorted by:
  1. **Priority weights**: `high` (3) > `medium` (2) > `low` (1).
  2. **Creation Timestamp**: Oldest `createdAt` first.

---

## 4. Lifecycle Handlers
* **Startup**: Triggered automatically during Express boot.
* **Graceful Shutdown**: Listens to process signals (`SIGINT`, `SIGTERM`). On termination, the worker halts polling, aborts any currently running pipeline simulation, and releases the DB task lock—transitioning the active job back to `PENDING` with an audit trail, dengan klaim durabilitas data dan zero stale locks (belum terverifikasi — klaim lama: 100% data durability).
