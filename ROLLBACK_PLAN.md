# Rollback Plan
**Date:** July 5, 2026

## Objective
To provide a structured, deterministic path to restore system stability in the event of a catastrophic deployment failure.

## Trigger Conditions
1. **P1 Outage:** 50%+ of live connectors fail to initialize.
2. **Data Corruption:** Checksum mismatch across historical stores.
3. **Severe Memory Leak:** Container memory exceeds limit leading to OOMKilled state.

## Rollback Procedure
1. **Isolate Traffic:** Route incoming application requests to the fallback static preview container.
2. **Halt Schedulers:** Terminate `AutomaticSnapshotScheduler` and `HistoricalWatchdog` to prevent corrupted snapshots.
3. **Database Reversion (If applicable):** Revert any schema changes applied in the latest deployment.
4. **Deploy Previous Image:** Rollback the container image to the last known stable tag.
5. **Verify State Integrity:** Run `SnapshotEngine.verifyIntegrity()` on the restored environment.
6. **Re-enable Schedulers:** Once verified, unpause the background tasks.
7. **Monitor:** Observe `DataFreshnessMonitor` for 15 minutes to confirm stable ingestion.
