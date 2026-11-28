# Sprint C3.1 — Publishing Autopilot Architecture Blueprint

This document acts as the technical blueprint of the **Autonomous Publishing Autopilot** module for the YouTube AI Autopilot & Enterprise Intelligence Platform. It details the Business, Frontend, Backend, and Database Architecture.

---

## 1. Business Architecture

### Why Publishing Autopilot Exists
High-volume digital content creation demands continuous optimization of metadata, CTR tracking, and publication scheduling. Standard manual uploading workflows suffer from significant operational latency, arbitrary posting schedules, and lack of systematic A/B testing. The **Autonomous Publishing Autopilot** module solves this by replacing manual steps with a closed-loop automated pipeline.

### Business Objective
1. **Maximize initial velocity**: Identify and publish during high-engagement audience cohorts slots automatically.
2. **Eliminate decision latency**: Use generative AI to draft and score thumbnail designs, high-performing titles, optimized video tags, and descriptions instantly.
3. **Continuous Performance Improvement**: Benchmark variant click-through-rates (CTRs) and duration watch-times, retraining predictive heuristics with zero manual intervention.

### Primary User
*   **Autonomous Channel Operators**: Non-technical content curators who manage media portfolios at scale.
*   **Enterprise Content Directors**: Executives seeking data-driven publishing strategies with zero guesswork.

### Expected Outcome
*   **100% automated video publishing cycles**: Audio-visual raw logs analyzed, metadata written, A/B variants deployed, and content pushed to target databases.
*   **Zero-waste scheduling**: Synchronized publication schedules mapped precisely to audience activity heatmaps.

### Current Implementation Maturity
*   **Frontend Controls**: Fully operational (`PublishingAutopilotTab.tsx`). It provides an interactive 10-step sequential stepper simulating local file parsing, Title/SEO generation, API dispatching, performance tracking, and continuous regression retraining, integrating directly with state-level callbacks (`onAddVideo`) to insert real records into the active video pool.
*   **Backend Sync Operations**: Fully operational (`server/modules/youtube/`). This backend provides a highly robust synchronization engine, startup recovery scanners to handle stale jobs, OAuth credential handlers, and detailed mock adapters that seamlessly run high-fidelity simulations when running without live Google tokens.

---

## 2. Frontend Architecture

The frontend consists of two major components that govern Publishing Autopilot operations:

### A. PublishingAutopilotTab Component
*   **File Location**: `/src/components/PublishingAutopilotTab.tsx`
*   **Responsibility**: Core viewport for the autonomous publishing engine. Renders the Best Time Engine insights, schedules automated posting slots, operates the 10-step progress workflow stepper, and drives the A/B Testing cockpit.
*   **Exported Components**: `PublishingAutopilotTab` (Default Export)
*   **Imported Dependencies**:
    *   `react`: `useState`, `useEffect`
    *   `lucide-react`: `Cpu`, `Calendar`, `Clock`, `Settings`, `CheckCircle`, `AlertCircle`, `RefreshCw`, `Sparkles`, `Search`, `Check`, `Zap`, `Play`, `PlayCircle`
*   **React Hooks**:
    *   `useState`:
        *   `autopilotEnabled`: Controls active/inactive state of the sequential stepper.
        *   `currentStep`: Monitors active workflow index ($0 \to 10$).
        *   `stepLogs`: Array of strings tracing live console output.
        *   `isProcessingAutopilot`: Toggles background progress timeout ticker.
        *   `scheduleTime`, `scheduleDay`, `scheduleNiche`: Governs the Best Time slot settings.
        *   `abTestActive`, `abTitleA`, `abTitleB`, `ctrA`, `ctrB`, `watchTimeA`, `watchTimeB`, `selectedWinner`: Manages state properties of the A/B test cockpit.
    *   `useEffect`: Employs a non-blocking sequential timeout loop to cycle through 10 distinct AI actions, printing specialized terminal logs and calling `onAddVideo` upon entering Step 7.
*   **Props**:
    *   `videos`: Array of currently active videos `{ id, title, ctr, views }`.
    *   `onAddVideo`: Callback function to push a drafted video directly to the system backend database.
*   **Shared State & Context**: Receives global video lists and mutations as props from `src/App.tsx`. Does not consume global React contexts.
*   **API Calls**: Indirectly triggers `POST /api/videos` on Step 7 by executing the `onAddVideo` parent prop.

### B. YouTubeConnector Component
*   **File Location**: `/src/components/YouTubeConnector.tsx`
*   **Responsibility**: Interface for provisioning live Google Workspace account credentials, manual sync execution, historic job tracking, and visualizing telemetry snapshots.
*   **Exported Components**: `YouTubeConnector` (Default Export)
*   **Imported Dependencies**:
    *   `react`: `useState`, `useEffect`, `useRef`
    *   `../utils/api-stream`: `dedupedFetch`
    *   `lucide-react`: `Youtube`, `Key`, `RefreshCw`, `CheckCircle2`, `XOctagon`, `Clock`, `AlertTriangle`, `Database`, `TrendingUp`, `ListRestart`, `BookOpen`, `Check`, `Info`, `ArrowRight`
*   **React Hooks**:
    *   `useState`: Tracks lists of connected channels, active sync jobs, snapshots, sync health telemetry, loaders, and active sync IDs.
    *   `useEffect`: Automatically pulls all statistics and sync lists on component mount.
    *   `useRef`: Storing reference accounts and job lists to prevent double-render trigger conditions.
*   **Props**: `onRefreshDashboard?: () => void`
*   **API Calls**:
    *   `GET /api/youtube/accounts`
    *   `GET /api/youtube/sync/jobs`
    *   `GET /api/youtube/sync-health`
    *   `GET /api/youtube/snapshots/:channelId`
    *   `GET /api/youtube/snapshots/videos/:channelId`
    *   `DELETE /api/youtube/accounts/:id`
    *   `POST /api/youtube/sync/:channelId`

---

## 3. Backend Architecture

The server-side implementation is decoupled into distinct modular services within `/server/modules/youtube/`:

```
server/modules/youtube/
├── types.ts          # Core type declarations for sync jobs and accounts
├── routes.ts         # Express routes & controller endpoint bindings
├── oauth.ts          # Google Client & OAuth token retrieval logic
├── sync-engine.ts    # Asynchronous background crawler & data ingestion pipeline
├── db.ts             # JSON database mapping helpers for app_db.json
├── api-connector.ts  # Google API Client interface & mock fallback datasets
└── sync-watchdog.ts  # Startup recovery scanner & health telemetry services
```

### Components Interaction Model

1.  **Authentication Gate**: `oauth.ts` builds authentication URLs or launches `/api/youtube/mock-oauth-login` if secrets are absent. On success, `routes.ts` extracts tokens, fetches channel identity from `api-connector.ts`, and registers the account in `db.ts`.
2.  **Sync Operations**: Manual or scheduled requests hit `POST /api/youtube/sync/:channelId`. This launches a non-blocking `Promise.resolve` within `sync-engine.ts`.
3.  **Data Ingestion**: The engine pulls metrics from `api-connector.ts`, appends tracking metrics in `db.ts` (`youtube_channel_snapshots`, `youtube_video_snapshots`), and publishes snapshots straight to the global store, triggering immediate updates in Recharts visualizers.
4.  **Job Integrity**: On startup, `sync-watchdog.ts` scans all historical jobs. If any job was left in a `running` state for more than 15 minutes (due to an unexpected server crash), it is programmatically marked as `failed` with error code `stale_sync_recovered`, preventing UI blocking loops.

---

## 4. Database Architecture

Data is structured as isolated tables inside `/data/app_db.json`:

### A. youtube_accounts
*   **Purpose**: Stores OAuth credentials and channel synchronization meta-states.
*   **Schema**:
    ```typescript
    interface YouTubeAccount {
      id: string;               // Channel ID
      email?: string;           // Google User Email
      channelName: string;      // Channel Title
      handle: string;           // Channel @handle
      avatar?: string;          // Thumbnail URL
      connectedAt: string;      // Date Joined
      lastSyncTimestamp?: string;// Last Sync Trigger
      accessToken: string;      // Encrypted OAuth Token
      refreshToken?: string;     // Refresh Token for offline flows
    }
    ```
*   **Writer**: `routes.ts` (OAuth callback processing).
*   **Reader**: `routes.ts` (`GET /api/youtube/accounts`), `sync-engine.ts` (to retrieve credentials).
*   **Update Trigger**: Updated automatically upon connection refresh or sync job completion.
*   **Lifecycle**: Maintained persistently. Purged fully upon account disconnect.

### B. youtube_sync_jobs
*   **Purpose**: Logs of historical background crawler task events.
*   **Schema**:
    ```typescript
    interface YouTubeSyncJob {
      id: string;
      channelId: string;
      status: 'pending' | 'running' | 'completed' | 'failed';
      startedAt: string;
      completedAt?: string;
      recordsSyncedCount: number;
      error?: string;
      updatedAt?: string;
    }
    ```
*   **Writer**: `sync-engine.ts` (starts job as 'running', writes result on complete/error), `sync-watchdog.ts` (startup failure recovery).
*   **Reader**: `routes.ts` (`GET /api/youtube/sync/jobs`).
*   **Update Trigger**: Triggered by manual operator sync, scheduler routines, or watchdog crash recoverer.
*   **Lifecycle**: Historical records preserved to compute sync health statistics.

### C. youtube_channel_snapshots
*   **Purpose**: Stores a time-series record of core channel statistics for chart visualization.
*   **Schema**:
    ```typescript
    interface YouTubeChannelSnapshot {
      id: string;
      channelId: string;
      timestamp: string;
      subscribers: number;
      views: number;
      watchTime: number;
      ctr: number;
    }
    ```
*   **Writer**: `sync-engine.ts` (appends a fresh row upon completion of every sync job).
*   **Reader**: `routes.ts` (`GET /api/youtube/snapshots/:channelId`).
*   **Lifecycle**: Cumulative historical rows representing long-term analytics trajectories.

### D. youtube_video_snapshots
*   **Purpose**: Stores video-by-video statistics and descriptions.
*   **Schema**:
    ```typescript
    interface YouTubeVideoSnapshot {
      id: string;               // vsnap-videoID
      videoId: string;
      channelId: string;
      timestamp: string;
      title: string;
      description: string;
      publishedAt: string;
      views: number;
      likes: number;
      comments: number;
      ctr: number;
      tags?: string[];
    }
    ```
*   **Writer**: `sync-engine.ts` (batch upserts video metadata for all parsed assets).
*   **Reader**: `routes.ts` (`GET /api/youtube/snapshots/videos/:channelId`).
*   **Lifecycle**: Overwrites/adds historical entries to trace visual optimization results.
