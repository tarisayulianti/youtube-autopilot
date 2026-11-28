# Sprint C3.1 — Publishing Autopilot Dependency Map

This document inventories the REST API surfaces, diagrams the system dependency hierarchy, and maps all hardcoded or simulated points in the Publishing Autopilot module.

---

## 1. REST API Inventory

All endpoints are registered under `/api/youtube` (except `/api/videos` which is a global platform route).

### A. GET `/api/youtube/auth/url`
*   **Method**: `GET`
*   **Caller**: `YouTubeConnector.tsx` (Sign In Button)
*   **Handler**: `router.get('/auth/url')` in `server/modules/youtube/routes.ts`
*   **Service**: `getAuthUrl` in `server/modules/youtube/oauth.ts`
*   **Database Interaction**: Cache state & PKCE challenge tokens to `GoogleSession` in-memory.
*   **Response**: `{ url: "https://accounts.google.com/o/oauth2/v2/auth..." }`
*   **Error Handling**: Returns `500` with the error text description if URL generation fails.

### B. GET `/api/youtube/mock-oauth-login`
*   **Method**: `GET`
*   **Caller**: Automated browser popup window fallback when local Google secrets are unconfigured.
*   **Handler**: `router.get('/mock-oauth-login')` in `server/modules/youtube/routes.ts`
*   **Response**: Fully rendered interactive HTML Google Accounts Consent Simulator.

### C. GET `/api/youtube/accounts`
*   **Method**: `GET`
*   **Caller**: `YouTubeConnector.tsx` (on mount)
*   **Handler**: `router.get('/accounts')` in `server/modules/youtube/routes.ts`
*   **Service**: `getAccounts` in `server/modules/youtube/db.ts`
*   **Database Interaction**: Reads the `youtube_accounts` array from `data/app_db.json`.
*   **Response**: `YouTubeAccount[]`
*   **Error Handling**: Sends `500` status JSON.

### D. DELETE `/api/youtube/accounts/:id`
*   **Method**: `DELETE`
*   **Caller**: `YouTubeConnector.tsx` (Disconnect Button)
*   **Handler**: `router.delete('/accounts/:id')` in `server/modules/youtube/routes.ts`
*   **Service**: `removeAccount` in `server/modules/youtube/db.ts`
*   **Database Interaction**: Purges matching account from `youtube_accounts`. Cascades deletes through jobs and channel/video snapshots.
*   **Response**: `{ success: true, message: "Disconnected..." }`
*   **Error Handling**: Sends `500` status JSON on validation or write failure.

### E. GET `/api/youtube/sync/jobs`
*   **Method**: `GET`
*   **Caller**: `YouTubeConnector.tsx` (Periodic sync log table poll)
*   **Handler**: `router.get('/sync/jobs')` in `server/modules/youtube/routes.ts`
*   **Service**: `getSyncJobs` in `server/modules/youtube/db.ts`
*   **Database Interaction**: Reads historical logs from `youtube_sync_jobs` inside `data/app_db.json`.
*   **Response**: `YouTubeSyncJob[]`
*   **Error Handling**: Sends `500` status JSON.

### F. POST `/api/youtube/sync/:channelId`
*   **Method**: `POST`
*   **Caller**: `YouTubeConnector.tsx` (Sync Now Button)
*   **Handler**: `router.post('/sync/:channelId')` in `server/modules/youtube/routes.ts`
*   **Service**: `runChannelSync` in `server/modules/youtube/sync-engine.ts`
*   **Database Interaction**: Creates tracking sync job as `'running'`. Upon background task completion, writes channel analytics snapshots and video metadata to database file, transitioning job to `'completed'`.
*   **Response**: `{ success: true, message: "Asynchronous synchronization job queued..." }`
*   **Error Handling**: Responds `500` if the channel is missing. Thread-level crawler failures are caught and written as `'failed'` status with specific error messages on the job item in JSON.

### G. GET `/api/youtube/snapshots/:channelId`
*   **Method**: `GET`
*   **Caller**: `YouTubeConnector.tsx` (Charts rendering)
*   **Handler**: `router.get('/snapshots/:channelId')` in `server/modules/youtube/routes.ts`
*   **Service**: `getChannelSnapshots` in `server/modules/youtube/db.ts`
*   **Database Interaction**: Reads chronological rows matching `channelId` from `youtube_channel_snapshots`.
*   **Response**: `YouTubeChannelSnapshot[]`
*   **Error Handling**: Sends `500` status JSON.

### H. GET `/api/youtube/snapshots/videos/:channelId`
*   **Method**: `GET`
*   **Caller**: `YouTubeConnector.tsx` (Video table rendering)
*   **Handler**: `router.get('/snapshots/videos/:channelId')` in `server/modules/youtube/routes.ts`
*   **Service**: `getVideoSnapshots` in `server/modules/youtube/db.ts`
*   **Database Interaction**: Reads video stats rows matching `channelId` from `youtube_video_snapshots`.
*   **Response**: `YouTubeVideoSnapshot[]`
*   **Error Handling**: Sends `500` status JSON.

### I. GET `/api/youtube/sync-health`
*   **Method**: `GET`
*   **Caller**: `YouTubeConnector.tsx` (Health panel visualizer)
*   **Handler**: `router.get('/sync-health')` in `server/modules/youtube/routes.ts`
*   **Service**: `SyncHealthService.getJobHealthReport` in `server/modules/youtube/sync-watchdog.ts`
*   **Database Interaction**: Reads and groups rows from `youtube_sync_jobs`.
*   **Response**: Compiled status structure detailing active, stale, failed, and completed ratios.

### J. POST `/api/videos`
*   **Method**: `POST`
*   **Caller**: `PublishingAutopilotTab.tsx` (indirectly via `onAddVideo` Step 7 trigger)
*   **Handler**: `app.post("/api/videos")` in `server.ts`
*   **Database Interaction**: Appends newly drafted autopilot videos directly into the `videos` database array.
*   **Response**: JSON representation of the created video object.

---

## 2. Dependency Hierarchy Diagram

The following model represents the directional structural layers of the publishing module:

```
[FRONTEND CONTROLLER LAYER]
   - src/App.tsx (Main Coordinator / handleAddVideo)
        |
        +---> src/components/PublishingAutopilotTab.tsx (Stepper Cockpit & A/B State)
        |
        +---> src/components/YouTubeConnector.tsx (Account Sync & Telemetry UI)
                 | (dedupedFetch / api-stream.ts)
                 v
[REST ROUTER GATEWAY]
   - server.ts (Mounts routing groups under /api)
        |
        +---> server/modules/youtube/routes.ts (Captures requests, parses headers)
                 |
                 v
[BUSINESS LOGIC & WORKERS]
   - server/modules/youtube/sync-engine.ts (Background Promise Crawler Engine)
   - server/modules/youtube/sync-watchdog.ts (Startup Recovery Sweeps & Metrics API)
   - server/modules/youtube/oauth.ts (Credential Token Exchange)
                 |
                 +---> googleapis (External Google SDK Integration)
                 |
                 v
[DB HELPER LAYER]
   - server/modules/youtube/db.ts (Decoupled helper queries & mutations)
                 |
                 v
[CORE DATABASE DRIVER]
   - server/db.ts (Core readDB / saveDB system wrapper)
                 |
                 v
[PHYSICAL PERSISTENCE LAYER]
   - data/app_db.json (Global JSON database storage)
```

---

## 3. Hardcoded Detection Map

The following elements represent hardcoded defaults, simulated behaviors, or sandbox fallback coordinates in the active files.

### A. Client Side (`src/components/PublishingAutopilotTab.tsx`)
1.  **Stepper Action Logs**:
    *   *Location*: `useEffect` progress tracker (Lines 83–104).
    *   *Value*: All success descriptions (e.g. `"[SUCCESS] Pixel flow & speech transcripts parsed using local ffmpeg threads."`) are fully hardcoded strings outputted sequentially over time.
2.  **Steps Inventory Definition**:
    *   *Location*: `stepsList` static array (Lines 52–61).
    *   *Value*: All 10 workflow headers and description subtitles are static.
3.  **A/B Test Cockpit Variables**:
    *   *Location*: Component initialization state (Lines 41–47).
    *   *Value*: Titles A and B (`"I Built an AI Agent..."` / `"Why You Need an AI YouTube..."`), CTR levels (`6.4` / `8.9`), and watchtimes (`320` / `450`) are fully static.
4.  **A/B Evaluation Routine**:
    *   *Location*: `runAutoSelectWinner` method (Lines 65–74).
    *   *Value*: Employs static conditional checks comparing hardcoded CTR values inside state variables to output version winner text.

### B. Server Side (`server/modules/youtube/`)
1.  **Mock Token Exchange Fallback**:
    *   *Location*: `oauth.ts` (Lines 48–51).
    *   *Value*: Returns static credential variables `mock_access_token_v3` and `mock_refresh_token_v3` with static 1-hour expiry when credentials are absent in `.env`.
2.  **Mock Channel Identity**:
    *   *Location*: `api-connector.ts` (Lines 43–49).
    *   *Value*: Resolves to name `"Autonomous Creator AI"` dengan jumlah subscriber dan views statis CONTOH (154.200 / 3.120.000 — data mock mode sandbox, bukan data nyata).
3.  **High-Fidelity Mock Videos Catalog**:
    *   *Location*: `api-connector.ts` (Lines 89–281).
    *   *Value*: Houses over 190 lines of detailed video lists, description bodies, categories, tags, and view/like metrics representing a premium realistic creator channel. Serves as sandbox fallbacks to ensure rich UI visualization with zero credential dependency.
