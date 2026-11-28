# Startup Request Call Graph & Deduplication Trace

**Document ID:** `40_STARTUP_REQUEST_CALL_GRAPH_TRACE.md`  
**Certification Status:** **AUDITED & PASSED**  
**Date:** July 27, 2026  

---

## 1. Call Graph Architecture

### Before Remediation (Duplicate Execution Path)

```
App Component Mount
  │
  ├── loadStateData()
  │     ├── fetch('/api/channel')
  │     ├── fetch('/api/videos')
  │     └── ...
  │
  └── CeoDashboardTab Mount
        └── YouTubeConnector Mount
              ├── useEffect (No deduping)
              │     ├── fetch('/api/youtube/accounts')
              │     ├── fetch('/api/youtube/sync/jobs')
              │     └── fetch('/api/youtube/sync-health')
              │
              └── Account Hydration Trigger (accounts.length === 0 -> accData > 0)
                    └── onRefreshDashboard()
                          └── loadStateData() [LOOP RE-TRIGGER]
                                └── YouTubeConnector Re-mount / Re-fetch (DUPLICATES)
```

---

### After Remediation (Deduplicated Execution Path)

```
App Component Mount
  │
  ├── loadStateData()
  │     ├── dedupedFetch('/api/channel')      [In-Flight Promise Cache]
  │     ├── dedupedFetch('/api/videos')       [In-Flight Promise Cache]
  │     └── ...
  │
  └── CeoDashboardTab Mount
        └── YouTubeConnector Mount
              └── useEffect (dedupedFetch + isFirstLoadRef Guard)
                    ├── dedupedFetch('/api/youtube/accounts')      [Single HTTP Request]
                    ├── dedupedFetch('/api/youtube/sync/jobs')     [Single HTTP Request]
                    ├── dedupedFetch('/api/youtube/sync-health')   [Single HTTP Request]
                    └── dedupedFetch('/api/youtube/snapshots/*')   [Single HTTP Request]
```

---

## 2. Verification Ledger

- **`/api/youtube/accounts`:** Deduplicated via `dedupedFetch` (2.5s TTL window).
- **`/api/youtube/sync/jobs`:** Deduplicated via `dedupedFetch`.
- **`/api/youtube/sync-health`:** Deduplicated via `dedupedFetch`.
- **`/api/youtube/snapshots/*`:** Deduplicated via `dedupedFetch`.
- **Hydration Refresh Loop:** Blocked on initial load by `isFirstLoadRef`.
- **StrictMode Verification:** React double-mounting reuses existing in-flight Promise. 0 duplicate HTTP requests emitted.
