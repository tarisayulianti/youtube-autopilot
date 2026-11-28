# Sprint C3.1 — Publishing Autopilot Feature Matrix

This document maps all visible user interface components and functional capabilities of the Publishing Autopilot module, outlining their exact implementation status and physical code references.

---

## 1. User Interface Inventory

The visual presentation layer is constructed using Tailwind utility classes and Lucide React icons, adhering strictly to a premium light layout design.

### A. Publishing Control Center (`PublishingAutopilotTab.tsx`)
1.  **Module Header Panel (Card)**: Consumes `#publish-autopilot-root`. Displays a custom module logo, eyebrow context (`Module 15 Autopilot Engine`), and the control center title.
2.  **Autopilot Master Switch (Toggle Button)**: Styled with smooth transitions (`transition-all duration-300`). Handles clicking triggers to start or abort the 10-step progress loops.
3.  **Best Time Engine Insights (Card)**: Visual block displaying optimal hours (18:30 UTC), optimal day (Wednesday), and cohort behavior analysis descriptions.
4.  **Autopilot Post Scheduler (Form/Card)**: Contains high-contrast interval buttons (Daily, Weekly, Monthly) and manual configuration inputs.
5.  **Scheduler Input Controls (Inputs)**:
    - *"Schedule Day"* (text input bound to local state `scheduleDay`)
    - *"Post Hour"* (text input bound to local state `scheduleTime`)
    - *"Active Niche Descriptor"* (text input bound to local state `scheduleNiche`)
6.  **Next Automated Slot Badge (Alert)**: Styled in emerald (`bg-emerald-500/5 text-slate-300 border-emerald-500/10`) to provide success confirmation.
7.  **AI Workflow Workspace (Card)**: Conditionally displays a standby visual splash or the active multi-step progress dashboard.
8.  **Engine Standby Splash (Layout)**: Centered layout featuring a pulsing `PlayCircle` icon and step-by-step trigger explanations.
9.  **Workflow Step Progress Bar (Progress)**: Displays animated horizontal completion tracks (`bg-gradient-to-r from-cyan-400 to-blue-600`) and numeric percentage ratios.
10. **Vertical Stepper Timeline (Timeline)**: List of 10 sequential tasks tracking checkmarks, loading indicators (`RefreshCw` spins), or queued states.
11. **Live Shell Logs Terminal (Console/Output)**: Styled as an authentic monospace terminal (`bg-slate-950 text-cyan-400`) displaying background pipeline events.
12. **A/B Testing Cockpit (Card)**: Split-column layout rendering title performance metrics.
13. **Testing Status Badge (Badge)**: Displays a amber "ACTIVE TEST" indicator or a green "TEST DEPLOYED" confirmation.
14. **Variant Workspace Cards A & B (Cards)**: Independent visual blocks tracing title variants, CTR ratios, and watchtimes.
15. **Winner Selection Algorithm (Button)**: CTA button executing statistical winner selection.
16. **Automatic Winner Alert (Alert)**: Highlights the selected champion, outperformance percentage margin, and search integration alerts.

### B. YouTube Connection Center (`YouTubeConnector.tsx`)
1.  **Connected Channels Grid (Grid)**: Displays connected Google channel accounts with individual avatar photos, names, handles, and dates connected.
2.  **Connect YouTube CTA (Button)**: Standard OAuth initiation trigger button.
3.  **Sync Now Action (Button)**: Spinning loader button mounted on each card to trigger a background sync.
4.  **Disconnect Action (Button)**: Red outline action button to remove accounts with cascade cleanup.
5.  **Background Sync Jobs List (Table)**: Rows detailing the ID, Channel, Sync Timestamp, Records Synced volume, and status.
6.  **Sync Status Badge (Badges)**: Color-coded badges for `'pending'` (amber), `'running'` (blue), `'completed'` (green), and `'failed'` (red).
7.  **Telemetry Summary (Cards)**: Fast metrics listing Total Jobs, Active, Stale, and Failure counts.

---

## 2. Functional Inventory & Classification

Each system feature is classified based on its actual codebase implementation.

### Status Classification Criteria
*   **DONE** 🟩: Fully implemented, integrated, and verified on both client and server.
*   **PARTIAL** 🟨: Client interaction state is functional, but back-end service layers are simulated or rely on fallbacks.
*   **PLACEHOLDER** 🟦: UI controls are fully interactive, but backend background schedulers are planned.
*   **DUMMY** ⬜: Displays simulated data with zero functional backend state hooks.

### Functional Matrix

| Code Module | Feature / Capability | Description | Classification | Code Reference |
| :--- | :--- | :--- | :---: | :--- |
| `routes.ts` | **Google OAuth Connection** | Initiates standard Google login using secure PKCE and YouTube API scopes. | **DONE** 🟩 | `server/modules/youtube/oauth.ts` (Line 20) |
| `routes.ts` | **Sandbox Consent Simulator** | Delivers an automated HTML simulator interface to test OAuth login redirects when Google credentials are not set. | **DONE** 🟩 | `server/modules/youtube/routes.ts` (Line 83) |
| `sync-engine.ts` | **Incremental Background Sync** | Multi-step asynchronous job crawling channel metrics, watchtime, and subscriber levels. | **DONE** 🟩 | `server/modules/youtube/sync-engine.ts` (Line 16) |
| `sync-watchdog.ts`| **Startup Job Recovery Scan** | Startup crawler intercepting running jobs older than 15 minutes, marking them failed to resolve UI hang risk. | **DONE** 🟩 | `server/modules/youtube/sync-watchdog.ts` (Line 8) |
| `sync-watchdog.ts`| **Telemetry Health Service** | Aggregates all sync logs into real-time quality and status statistics. | **DONE** 🟩 | `server/modules/youtube/sync-watchdog.ts` (Line 51) |
| `db.ts` | **Cascade Account Disconnect** | Deletes connected channels, purging related snapshots, jobs, and video metadata in one transactional pass. | **DONE** 🟩 | `server/modules/youtube/db.ts` (Line 56) |
| `api-connector.ts`| **Google API Client / Fallback** | Integrates live YouTube Data API and Google YouTube Analytics API, with rich fallback sandbox data. | **DONE** 🟩 | `server/modules/youtube/api-connector.ts` (Line 4) |
| `PublishingAutopilotTab`| **10-Step Sequential Stepper** | Visual progression sequencer carrying out the full mock publication flow. | **PARTIAL** 🟨 | `src/components/PublishingAutopilotTab.tsx` (Line 77) |
| `PublishingAutopilotTab`| **Autopilot Portfolio Injection** | Successful progress through Step 7 dynamically appends a newly optimized draft video into the main portfolio DB. | **DONE** 🟩 | `src/components/PublishingAutopilotTab.tsx` (Line 94) |
| `PublishingAutopilotTab`| **A/B Testing Cockpit Heuristic** | Performs mathematical comparison between variant stats, selecting and declaring the champion variant. | **PARTIAL** 🟨 | `src/components/PublishingAutopilotTab.tsx` (Line 65) |
| `PublishingAutopilotTab`| **Post Schedule Forms** | Interactive form elements capturing schedule details and intervals. | **PLACEHOLDER** 🟦| `src/components/PublishingAutopilotTab.tsx` (Line 212) |
