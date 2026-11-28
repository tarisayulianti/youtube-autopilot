# 176. Upload Runtime Trace Report

This document outlines the end-to-end execution path for a single publishing task using the **Real YouTube Upload Connector**.

---

## 1. Trace Overview

```
[ Operator Interface ] ──► Triggers publish job / sets strategy to YOUTUBE_API
         │
         ▼
[ SQLite Task Queue ] ────► Task registered as PENDING
         │
         ▼
[ Background Worker ] ────► Poller locks job (RUNNING) and invokes publisher.ts
         │
         ▼
[ Publisher Engine ] ─────► Drives 15-stage workflow, triggers YOUTUBE_API strategy
         │
         ▼
[ OAuth Token Manager ] ──► Automatically refreshes Google Workspace access token
         │
         ▼
[ Resumable Uploader ] ───► Handshakes session, transmits chunked video binary streams
         │
         ▼
[ Portfolio Database ] ───► Appends newly registered videoId into local catalog database
         │
         ▼
[ Queue Completion ] ─────► Task marked SUCCESS, worker thread locks are released
         │
         ▼
[ Operator Dashboard ] ───► Live polls health stats, slide-in banner updates with details
```

---

## 2. Phase-by-Phase Trace Log verification

### Phase A: Handoff and Acquisition
- The background poller in `worker.ts` detects a PENDING task with `strategy` set to `YOUTUBE_API`.
- It locks the record and assigns its local `workerId`.
- The task is immediately handed off to `publishTask(taskId)` in the central `publisher.ts`.

### Phase B: Verification & Strategy Resolve
- Stages 1 through 6 run validation checks.
- Stage 7 (`RESOLVING_STRATEGY`) detects `YOUTUBE_API`. It accesses the active YouTube connector database to look up the credentials for `channelId`.
- The OAuth Token Manager automatically refreshes credentials if the current expiration window has passed.

### Phase C: Stream Upload & UI Sync
- Stage 10 (`DISPATCHING_STREAM`) invokes `executeResumableUpload`.
- The Uploader handshakes with Google's servers, starts chunked streaming, and updates `activeUploadState`.
- The user's dashboard polls `/api/publishing/upload-health` and renders a dedicated live telemetry widget showing the upload speed, countdown timers, and active chunk states.

### Phase D: Post-Publish Integration
- Once the last chunk is streamed, Google returns the official YouTube `videoId`.
- The task records the `videoId`, appends audit logs, and writes the completed video node to `db.videos`.
- The worker releases all thread locks, resetting status variables cleanly.
