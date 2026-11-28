# Sprint C3.1 — Publishing Autopilot Runtime Flow

This document details the precise runtime execution flows of the two primary user-driven pipelines in the Publishing Autopilot module.

---

## Pipeline A: Sequential Stepper Loop (Client-Side Autopilot)

The following pipeline tracing demonstrates what happens when an operator activates the main "Autopilot Level" switch in the header of the Autonomous Publishing Control Center.

```
+--------------------------------------------------------+
|                      OPERATOR                          |
|  Clicks "SYSTEM AUTOPILOT LEVEL" Toggle Switch in UI    |
+---------------------------+----------------------------+
                            |
                            v
+--------------------------------------------------------+
|                  REACT VIEWPORT COMPONENT              |
|  Renders components in /src/components/                |
|  Target Component: PublishingAutopilotTab.tsx          |
+---------------------------+----------------------------+
                            |
                            v
+--------------------------------------------------------+
|                     EVENT HANDLER                      |
|  Calls triggerAutopilotCycle() inside the React class  |
|  - Sets autopilotEnabled = true                       |
|  - Resets currentStep = 0                              |
|  - Spawns initial step log array: "[INITIATED]..."     |
|  - Sets isProcessingAutopilot = true                  |
+---------------------------+----------------------------+
                            |
                            v
+--------------------------------------------------------+
|                    REACT STATE MOTOR                   |
|  Local component state updates trigger UI re-render,    |
|  showing the terminal panel and starting the progress   |
|  bar. The active useEffect[isProcessingAutopilot]      |
|  trigger is armed.                                     |
+---------------------------+----------------------------+
                            |
                            v
+--------------------------------------------------------+
|                STEPPER BACKGROUND LOOPS ($0 -> $10)    |
|  A series of 1-second setTimeout delays cycle steps     |
|  from index 0 to 9. Step progress is written to        |
|  stepLogs. Upon entering Step 7 (Index 6):             |
|  Calls onAddVideo(...) parent callback handler         |
+---------------------------+----------------------------+
                            |
                            v
+--------------------------------------------------------+
|                   PARENT EVENT COCKPIT                 |
|  Event handler handleAddVideo() inside /src/App.tsx    |
|  captures payload: { title, category, views, ctr }     |
+---------------------------+----------------------------+
                            |
                            v
+--------------------------------------------------------+
|                    REST API ROUTE                      |
|  Initiates fetch("/api/videos", { method: "POST" })    |
|  with payload serialized into JSON structure           |
+---------------------------+----------------------------+
                            |
                            v
+--------------------------------------------------------+
|                   EXPRESS HANDLER ROUTE                |
|  Express router in server.ts intercepts request        |
|  Method: POST / URL: /api/videos                       |
+---------------------------+----------------------------+
                            |
                            v
+--------------------------------------------------------+
|                     BUSINESS LOGIC                     |
|  - Reads active JSON database: getDB()                 |
|  - Formulates unique ID: vid-${Date.now()}             |
|  - Structurizes new VideoData object with properties:  |
|    likes, comments, average percentage viewed          |
|  - Appends video object straight to db.videos array    |
+---------------------------+----------------------------+
                            |
                            v
+--------------------------------------------------------+
|                   DATABASE PERSISTENCE                 |
|  Calls saveDB(db) to write the updated structure back  |
|  synchronously to /data/app_db.json                   |
+---------------------------+----------------------------+
                            |
                            v
+--------------------------------------------------------+
|                     API RESPONSE                       |
|  Express responds with status 200: res.json(newVideo)  |
+---------------------------+----------------------------+
                            |
                            v
+--------------------------------------------------------+
|               REACT CLIENT STATE MUTATION              |
|  App.tsx resolves fetch Promise and appends the new    |
|  video object directly to the active videos state array |
+---------------------------+----------------------------+
                            |
                            v
+--------------------------------------------------------+
|                     UI RE-RENDER                       |
|  - The updated videos array prop causes               |
|    PublishingAutopilotTab.tsx to re-render.           |
|  - OverviewTab.tsx re-renders to reflect updated counts|
+---------------------------+----------------------------+
                            |
                            v
+--------------------------------------------------------+
|                    VISUAL FEEDBACK                     |
|  - Stepper advances to "Step 8: Performance Monitoring"|
|    with checkmarks updated.                            |
|  - Terminal outputs "[SUCCESS] Asset connected."       |
|  - Step 10 resolves, triggers system alert() and      |
|    resets the toggle state back to inactive (STANDBY).|
+--------------------------------------------------------+
```

---

## Pipeline B: Account Synchronization Flow (YouTubeConnector)

This pipeline traces what occurs when an operator triggers a manual synchronization job on a connected YouTube channel card to ingest live metric snapshots.

```
1.  [Operator Action]: Clicking "Sync Now" next to a connected channel card in the YouTubeConnector view.
2.  [React Component]: YouTubeConnector (`src/components/YouTubeConnector.tsx`) processes click event.
3.  [Event Handler]: Calls `handleSync(channelId)` which disables the sync button and sets the local state `syncingId = channelId`.
4.  [REST API Call]: Initiates an HTTP POST call via the deduplicated Fetch utility:
    `POST /api/youtube/sync/:channelId`
5.  [Express Route]: Express handles this route in `/server/modules/youtube/routes.ts`:
    `router.post('/sync/:channelId', async (req, res) => { ... })`
6.  [Business Logic]:
    - Calls `runChannelSync(channelId)` in `/server/modules/youtube/sync-engine.ts`.
    - Immediately registers an active sync job inside the local tracking list with status set to `'running'` via `addSyncJob()`.
    - Spawns a non-blocking, background execution worker loop (`Promise.resolve().then(...)`) to prevent network timeout.
    - Responds instantly to the HTTP request with:
      `res.json({ success: true, message: 'Asynchronous synchronization job queued...' })`
7.  [Background Data Ingestion]:
    - Inside the background promise: `fetchChannelMetadata()` pulls fresh subscriber metrics.
    - `fetchAnalytics()` retrieves total accumulated views, watch times, and CTR percentages.
    - `fetchVideos()` downloads recent metadata list.
    - Standardizes metrics and writes snapshots using `addChannelSnapshot()` and `upsertVideoSnapshot()`.
    - Merges newly obtained subscriber values straight into the core global database (`mainDb.channel`), maintaining immediate backward-compatibility.
    - Closes task tracking by updating status to `'completed'` via `updateSyncJob(jobId, { status: 'completed' })`.
8.  [Database Persistence]: Automatically saves changes to `/data/app_db.json` via helper action `saveYouTubeDB()`.
9.  [Client-Side Monitoring]:
    - `YouTubeConnector` maintains a background interval fetching `GET /api/youtube/sync/jobs` every 4 seconds.
    - Upon detecting that the job status has migrated from `running` to `completed`, it disables the sync loader state (`syncingId = null`) and triggers `onRefreshDashboard()`.
10. [UI Re-render]: React renders the refreshed channel metrics, updating subscriber totals on cards, and appending the completed synchronization job to the sync log timeline list.
11. [Visual Feedback]: Loader spinner stops spinning. Completed green success badge displays next to the synced channel card, indicating a successful integration run.
```
