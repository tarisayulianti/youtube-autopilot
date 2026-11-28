# 451 — Identity Runtime Daemon & Non-Blocking Scheduler

## 1. Subsystem Overview
The **Identity Runtime Daemon** is a non-blocking background daemon that monitors security states, cleans up inactive sessions, expires temporary JIT privilege grants, and evaluates risk profiles. This daemon runs as a continuous background scheduler within the parent platform process, verifying compliance and maintaining the security of all sessions.

---

## 2. Daemon Architecture & Execution Loop

```
+-----------------------------------------------------------------------------+
|                          SERVER INITIALIZATION                              |
|                    (IdentityRuntime.start() Called)                        |
+-----------------------------------------------------------------------------+
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                     NON-BLOCKING BACKGROUND INTERNALS                      |
|                  (Node.js 60-Second Background Tick Loop)                   |
+-----------------------------------------------------------------------------+
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                             TICK ALGORITHM                                  |
|                                                                             |
|  1. Parse all registered Global Session Records                            |
|  2. If session.expiresAt < now and active is TRUE:                          |
|     - Set active = FALSE                                                    |
|     - Commit Session Expiry Status in identityDb                            |
|     - Log "SESSION_AUTO_EXPIRED" audit trail                                 |
|                                                                             |
|  3. Parse active Just-In-Time (JIT) access grants                           |
|  4. If grant.expiresAt < now and active is TRUE:                            |
|     - Set active = FALSE                                                    |
|     - Revoke elevated permissions from User profile                          |
|     - Log "JIT_ACCESS_AUTO_EXPIRED" audit trail                              |
+-----------------------------------------------------------------------------+
```

---

## 3. Threat Intelligence Synchronization Checks
While checking temporal session status, the runtime execution loop evaluates the system state for potential security events:
*   **Anomalous Action Correlators**: Analyzes consecutive login events across all session identifiers to flag geodistributed logins ("impossible travel").
*   **Resource Garbage Collection**: Cleans up older, revoked session tokens and audit logs over 90 days old to prevent database index exhaustion.

---

## 4. Operational Controls & Process Interlocks
*   **Initialization**: `IdentityRuntime.start()` is bound directly to the server startup pipeline in `server.ts`.
*   **Graceful Shutdown**: On system termination signals (`SIGTERM`, `SIGINT`), `IdentityRuntime.stop()` clears active interval handlers to allow the Node.js process to exit cleanly with zero open handles.
