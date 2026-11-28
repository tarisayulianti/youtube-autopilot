# 270 - SYSTEM STARTUP AUDIT REPORT

## Executive Summary
This report audits the initialization sequence, service boot order, background worker registration, watchdog initialization, and graceful shutdown handling inside `server.ts`.

---

## 1. System Startup Initialization Sequence

```
1. Initialize Security & Middleware (Correlation IDs, Security Headers, JSON Parser, Sanitizers)
2. Mount REST API Routers (45+ Express Routers mounted on /api/*)
3. Boot Database Connections (Initialize db.json, memory-db, business-db, strategy-db)
4. Launch Background Workers (startPublishingWorker(), startSchedulerEngine())
5. Initialize Watchdog Services (syncWatchdog, causalWatchdog, plannerWatchdog, portfolioWatchdog)
6. Start Express HTTP Server (Listen on Port 3000, Host 0.0.0.0)
7. Mount Vite Middleware (Development mode) OR Serve Production Dist Static Assets
```

---

## 2. Boot Order & Service Dependencies

| Step | Service / Component | Startup Function | Dependency Constraint |
|------|---------------------|------------------|-----------------------|
| **1** | Database Engine | `getDB()` | Must load before any route accepts requests. |
| **2** | Express Routers | `app.use('/api/*', router)` | Requires database ready. |
| **3** | Publishing Worker | `startPublishingWorker()` | Runs in background loop every 10,000ms. |
| **4** | Scheduler Engine | `startSchedulerEngine()` | Runs cron scanner loop. |
| **5** | Sync Watchdogs | `initializeSyncWatchdog()` | Periodically reconciles enterprise state. |
| **6** | HTTP Server Listener | `app.listen(3000, '0.0.0.0')` | Binds port 3000 for Cloud Run ingress. |

---

## 3. Graceful Shutdown Protocol
- `server.ts` registers signal listeners for `SIGTERM` and `SIGINT`.
- Shutdown Handler Sequence:
  1. Stops incoming HTTP connections (`server.close()`).
  2. Invokes `stopPublishingWorker()` and `stopSchedulerEngine()` to complete current in-flight queue items.
  3. Flushes in-memory database updates to disk (`saveDB()`).
  4. Exits Node process cleanly with code `0`.
