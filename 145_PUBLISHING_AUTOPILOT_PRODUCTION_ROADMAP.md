> **KOREKSI — 28 Nov 2026:** Klaim kesiapan produksi, skor, dan sertifikasi di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026. Audit menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6); semuanya sudah diperbaiki dan terverifikasi per 28 Nov 2026. Namun skor dan sertifikasi di dokumen ini TIDAK PERNAH diukur dengan metode yang bisa direproduksi dan BUKAN bukti siap produksi. Jangan jadikan dokumen ini sebagai bukti kesiapan produksi.

---

# Sprint C3.1 — Publishing Autopilot Production Roadmap

This document outlines the UX feedback audit, technical architectural risks, and a prioritized, phased implementation roadmap to migrate the Publishing Autopilot module from its current mock/hybrid state to a resilient, production-ready system.

---

## 1. User Experience (UX) Feedback Audit

Evaluation of operator interactions and the quality of visual feedback across all system actions.

| Operator Action | Action Target | Visual Feedback Mechanism | UX Evaluation | Recommendations |
| :--- | :--- | :--- | :--- | :--- |
| **Create** | Connect Account | Blue CTA button disables and triggers a spinning loader (`isConnecting`). Popup window opens. On success, account fades into grid. | **Outstanding** 🟢 | Maintain exact design. |
| **Edit** | Scheduler Params | Input forms display typed characters immediately. Alerts state when the next scheduled slot resides. | **Fair** 🟡 | Add a explicit "Save Schedule" confirmation state or toast. |
| **Delete** | Disconnect Channel| Operator is greeted with a native browser confirmation prompt. On accept, the channel fades out immediately. | **Outstanding** 🟢 | Cascade animations are fluid and secure. |
| **Schedule** | Queue Intervals | Button group selection toggles active colors from dark slate to cyan instantly. | **Good** 🟢 | Ensure inputs are validated for timezone compliance. |
| **Publish** | Autopilot Stepper | Stepper tracks percentages, updates horizontal bar gradients, prints terminal lines, and fires success alerts. | **Excellent** 🟢 | Ensure the browser `alert()` is replaced with a clean non-blocking custom modal. |
| **Retry** | Synchronize Jobs | Manual sync triggers spinning icons on channel cards. Polls background jobs list, updating status badges. | **Excellent** 🟢 | Keeps non-blocking status logs highly transparent. |
| **Cancel** | Halt Stepper Run | Re-clicking the toggle halts background loops instantly and returns the workspace to the STANDBY splash. | **Good** 🟢 | Ensure active background server threads are cancelled too. |
| **History** | Jobs Timeline | Lists historical run IDs with exact records synced and error logs rendered under failure conditions. | **Outstanding** 🟢 | High visibility for operational debugging. |

---

## 2. Technical Architecture Risks

Documented pain points and structural limitations to be addressed prior to launch.

### A. Tight Coupling & Missing Abstraction
*   **The Issue**: `PublishingAutopilotTab.tsx` directly injects a new video into the parent state via callback on Step 7. This mixes frontend simulation stepper triggers with real database mutations, which can lead to visual sync bugs if the parent fails to write.
*   **Risk**: If an operator triggers the stepper, then closes the tab or refreshes at Step 6, the process halts, and the video is never created.

### B. Lack of Backend Schedulers
*   **The Issue**: Configured scheduler inputs (Day, Time, Niche) are saved only in local component state. No backend cron process exists to scan these configurations and execute uploads at those times.
*   **Risk**: Automated publishing is simulated on the client only, rendering the "Autonomous" scheduling aspect purely interactive but non-functional.

### C. Single-Thread JSON File Database Locks
*   **The Issue**: Both manual sync crawls and video database additions write directly to a single shared file: `/data/app_db.json`.
*   **Risk**: Simultaneous writes from multiple connected channels or automated upload threads can create file write race conditions, potentially corrupting the entire JSON database structure.

### D. Simulated Continuous Learning
*   **The Issue**: Step 10 ("Model Weight Continuous Retraining") prints realistic regression coefficients to the shell logs, but no actual statistical weights or model state tables are stored in the database.
*   **Risk**: Prediction heuristics remain static, and the continuous learning calibration is simulated.

### E. API Rate Limiting & Blocking
*   **The Issue**: `googleapis` data crawling is handled in standard background promises on the same Express thread.
*   **Risk**: Google API rate-limiting, token expiration, or network timeouts could trigger uncaught promise rejections, causing memory leaks or server-wide crashes.

---

## 3. Production Readiness Roadmap

A phased, non-destructive implementation plan to bring the Autonomous Publishing Autopilot to a fully robust production release.

```
       Phase 1                    Phase 2                    Phase 3                    Phase 4
+-------------------+      +-------------------+      +-------------------+      +-------------------+
|  Backend Task     |      |  Real Ingestion   |      |  A/B Test API     |      |   Weights Store   |
|  Queue & Schedulers| ---> |  & AI Generation  | ---> |  & Winner Logic   | ---> |  & Model Training |
|  (Sprint C3.1.1)  |      |   (Sprint C3.1.2) |      |   (Sprint C3.1.3) |      |   (Sprint C3.1.4) |
+-------------------+      +-------------------+      +-------------------+      +-------------------+
                                                                                          |
                                                                                          v
                                                                                   +-------------------+
                                                                                   |  Safety, Locking  |
                                                                                   |   & SLA Launch    |
                                                                                   |   (Sprint C3.1.5) |
                                                                                   +-------------------+
```

### Sprint C3.1.1: Backend Task Queue & Schedulers
*   **Objective**: Transition scheduling configurations from transient client state to a persistent database model and implement real background cron workers.
*   **Delivery Deliverables**:
    1.  Create a `youtube_schedules` table in `/data/app_db.json`.
    2.  Implement a backend cron scheduler service (using standard Node-cron or safe interval check loops) that scans active schedules.
    3.  Create a transactional background task queue manager (`youtube_upload_queue`) to log scheduled publishing runs.

### Sprint C3.1.2: Real Ingestion & AI Generation
*   **Objective**: Integrate authentic file parsing and media analysis APIs.
*   **Delivery Deliverables**:
    1.  Create a secure raw asset directory scanner `/data/uploads/` on the server.
    2.  Integrate server-side `ffmpeg` hooks to read file attributes (audio/video parameters, speech-to-text transcripts).
    3.  Connect the server-side Gemini API (`gemini-3.5-flash-lite` via the `@google/genai` SDK) to parse transcripts, generate high-performing title suggestions, and write optimized descriptions with low-competition tags.

### Sprint C3.1.3: A/B Testing API & Winner Selection
*   **Objective**: Map the A/B testing cockpit to actual YouTube metadata swap routines.
*   **Delivery Deliverables**:
    1.  Create an Express route `POST /api/youtube/ab-tests` to register active metadata experiments.
    2.  Implement a background job that pulls CTR statistics daily for both Variant A and Variant B via the YouTube Analytics API.
    3.  Code an automated mathematical winner selection routine on the server. Once the test duration is reached, the system designates the winner and updates the live video metadata on YouTube via the Data API.

### Sprint C3.1.4: Persistent Weights Store & Training Heuristics
*   **Objective**: Make the "Continuous Learning" loop physically real.
*   **Delivery Deliverables**:
    1.  Create a `model_weights` schema in `app_db.json` storing CTR prediction regression weights.
    2.  Implement a server-side linear regression training script. Upon A/B test completion, it ingests the resulting CTR and retention metrics to recalibrate the title-scoring weights.
    3.  Refactor Step 10 of the workflow to query these real database weights.

### Sprint C3.1.5: Database Locking, Safety & SLA Certification
*   **Objective**: Eradicate database write races and certify the system.
*   **Delivery Deliverables**:
    1.  Implement a file-locking queue (`fs-ext` or lockfile wrapper) inside `/server/db.ts` to ensure all writes to `app_db.json` are sequentialized and atomic.
    2.  Configure robust retry policies with exponential backoffs for Google API connections.
    3.  Conduct dry-run integration testing, execute linter and build suites, and certify the Publishing Autopilot module for live, enterprise-grade production launch.
