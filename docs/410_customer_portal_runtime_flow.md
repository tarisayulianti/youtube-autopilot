# 410 — Enterprise Customer Portal Runtime Flow

## Runtime Operations
1. **Startup**: `CustomerRuntime.start()` initializes the background daemon tick every 60,000ms.
2. **Tick Execution**:
   - Scans all pending invitations (`PortalInvitation`).
   - Marks invitations whose `expiresAt` < current timestamp as `expired`.
   - Records audit entries for system state changes.
3. **Shutdown**: `CustomerRuntime.stop()` clears interval timers cleanly during process termination.
