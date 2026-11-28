# 179. Simulation Detection Report

This document reports on the structural classification of the **YouTube Resumable Upload Connector** components, identifying where actual production protocols are active versus where high-fidelity simulation fallbacks operate.

---

## 1. Component Classification Matrix

We audited the entire publishing module hierarchy to classify its execution modes under real production environments versus developer/offline sandbox environments.

| Module Name | Execution Target | Real / Partial / Simulated | Remarks |
|---|---|---|---|
| **OAuth Token Manager** | Google Authorization API | **REAL** | Fully implements real Google token retrieval, proactive expiry calculation, and automatic refresh token persistence. |
| **Resumable Uploader (Mock Mode)**| In-memory buffers | **SIMULATED** | Automatically kicks in if developer credentials are unset. Simulates realistic chunked 256KB streams, network jitter, retries, and speed counters. |
| **Resumable Uploader (Real Mode)**| YouTube v3 Resumable Upload API| **REAL** | Fully implements real session handshake (`Location` headers), PUT chunk uploading, range queries, and offset synchronization. |
| **Upload Progress Engine** | Health Endpoint & Dashboard | **REAL** | Aggregates real-time transmission metrics (ETA, speed, chunk counts) and streams them to the UI. |
| **Database Updater** | SQLite & Channel JSON files | **REAL** | Triggers direct, permanent writes to the persistent local databases on task completion. |
| **Operator UI Console** | Operator Cockpit Component | **REAL** | Dynamic React state syncing via continuous polling interval. No mock layout components. |

---

## 2. Environment Auto-Detection Logic

The engine uses a deterministic, zero-config method to transition from simulator to real-world integration:
- If `process.env.GOOGLE_CLIENT_ID` or active production credentials are saved in the environment, the **Real Mode** pathway is resolved.
- If credentials are unset or the user registers a mock account (e.g. `mock_access_token_v3`), the **Simulated Mode** operates with high-fidelity performance metrics.
This prevents compilation/runtime exceptions for developers working in offline sandbox environments while guaranteeing instant, out-of-the-box production readiness.
