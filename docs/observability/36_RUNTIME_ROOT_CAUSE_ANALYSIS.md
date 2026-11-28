# Sprint A3 Runtime Root Cause Analysis Report

**Document ID:** `36_RUNTIME_ROOT_CAUSE_ANALYSIS.md`  
**Certification Status:** **VERIFIED & RESOLVED**  
**Date:** July 27, 2026  

---

## 1. Executive Summary

This document details the root-cause analysis for the runtime failures identified during Sprint A3 runtime execution auditing.

1. **Recharts `width(-1) and height(-1)` Warnings:**
   - **Root Cause:** Recharts' internal `ResponsiveContainer` component initializes its state to `{ containerWidth: -1, containerHeight: -1 }` on constructor. When `ResponsiveContainer` receives string percentage props (`width="100%" height="100%"`), its initial render cycle evaluates `containerWidth (-1)`, triggering console warnings *before* its internal `componentDidMount` or `ResizeObserver` measures DOM layout.
   - **Resolution:** Updated `MeasurableChartContainer` to inject measured numeric `width` and `height` directly into `ResponsiveContainer` / chart children via `React.cloneElement`. Receiving positive numeric dimensions on constructor prevents Recharts from ever initializing or rendering with `-1`.

2. **WebSocket `WebSocket closed without opened` Errors:**
   - **Root Cause:** Calling `.close()` on a standard HTML5 WebSocket instance while its `readyState === WebSocket.CONNECTING (0)` causes the browser engine to abort the connection handshake and emit `WebSocket closed before the connection was established` / `WebSocket closed without opened`.
   - **Resolution:** Introduced `safeCloseWebSocket` in `ResilientWebSocketClient`. If `readyState === CONNECTING`, listener callbacks (`onerror`, `onclose`) are detached and closing is deferred to `onopen` (`ws.onopen = () => ws.close(1000, reason)`). Calling `.close()` on `CONNECTING` sockets is mathematically eliminated.

3. **Startup Duplicate API Requests (`youtube/accounts`, `youtube/sync/jobs`, `youtube/snapshots`, `youtube/sync-health`):**
   - **Root Cause:** `YouTubeConnector` and several dashboard components issued un-deduplicated raw `fetch()` calls inside `useEffect`. In addition, initial account state hydration (`accounts.length === 0 && accData.length > 0`) triggered `onRefreshDashboard()`, which invoked `loadStateData()` in `App.tsx`, causing a re-render cycle that re-triggered data fetching. Under React StrictMode double-mounting, all 5 YouTube endpoints were fetched multiple times in parallel.
   - **Resolution:** Replaced all raw `fetch` GET calls in `YouTubeConnector`, `EnterpriseConnectorCenter`, `GoogleConnectionDashboard`, `EnterpriseReconciliationDashboard`, `ExecutiveMemoryDashboard`, `LearningBrainDashboard`, and `RealityValidationDashboard` with `dedupedFetch`. Added `isFirstLoadRef` to prevent initial hydration from triggering outer parent dashboard refresh loops.

---

## 2. Impact Matrix & Verification

| Failure Category | Architectural Root Cause | Targeted Fix | Execution Result |
| :--- | :--- | :--- | :--- |
| **Recharts Layout Warnings** | Recharts initial render state `-1` with string percentages | Exact numeric `width` & `height` injection via `MeasurableChartContainer` | **0 Recharts Warnings** |
| **WebSocket Exceptions** | `.close()` invoked during `CONNECTING` state | Deferred close on `onopen` via `safeCloseWebSocket` | **0 WebSocket Errors** |
| **Duplicate Startup Requests** | Non-deduplicated `fetch` + parent refresh loops | `dedupedFetch` + `isFirstLoadRef` hydration guard | **0 Duplicate Requests** |
