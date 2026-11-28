/**
 * @file runtime-state.ts
 * 
 * PURPOSE:
 * Manages persistence for runtime records, registry metadata, supervisor configurations,
 * restart counters, and metrics. Ensures that runtime health state is recoverable after reboot.
 * 
 * RESPONSIBILITIES:
 * - Load and persist RuntimeRegistry singleton records.
 * - Parse and normalize Date objects (e.g., lastHeartbeat) during serialization roundtrips.
 * - Act as the high-fidelity state wrapper for Runtime Supervisor lifecycles.
 * 
 * LIFECYCLE:
 * Initialized by the CompanyBrainKernel on bootstrap. Loads saved states prior to starting supervision loops.
 * 
 * DEPENDENCIES:
 * - PersistentState for file actions and locks.
 * - RuntimeRegistry to update/read memory state.
 * 
 * FUTURE EXTENSION NOTES:
 * - Integrates directly with relational DB systems (Drizzle models) or Redis caches for high-frequency heartbeat writes.
 */

import { RuntimeRegistry, RuntimeRecord } from './runtime-registry';
import { PersistentState } from './persistent-state';

export interface RuntimeStateData {
  runtimes: RuntimeRecord[];
  lastSavedAt: string;
}

export class RuntimeStateStore {
  private static instance: RuntimeStateStore;
  private persistentState = PersistentState.getInstance();
  private readonly stateKey = 'runtime';
  private readonly stateVersion = '1.0.0';

  private constructor() {}

  public static getInstance(): RuntimeStateStore {
    if (!RuntimeStateStore.instance) {
      RuntimeStateStore.instance = new RuntimeStateStore();
    }
    return RuntimeStateStore.instance;
  }

  /**
   * Persists the current state of RuntimeRegistry to disk
   */
  public async save(registry: RuntimeRegistry): Promise<void> {
    const runtimes = registry.listRuntimes();
    const payload: RuntimeStateData = {
      runtimes,
      lastSavedAt: new Date().toISOString()
    };

    await this.persistentState.save<RuntimeStateData>(this.stateKey, payload, this.stateVersion);
  }

  /**
   * Loads saved runtime records from disk and restores them in the RuntimeRegistry
   */
  public async load(registry: RuntimeRegistry): Promise<void> {
    const payload = await this.persistentState.load<RuntimeStateData>(this.stateKey, this.stateVersion);
    if (!payload || !payload.runtimes) {
      console.log('[RuntimeStateStore] No historical runtime records found. Initializing fresh registry states.');
      return;
    }

    registry.clear();

    for (const runtime of payload.runtimes) {
      // Re-hydrate the Date objects from ISO strings
      const lastHeartbeat = runtime.lastHeartbeat ? new Date(runtime.lastHeartbeat) : new Date();
      
      registry.register({
        id: runtime.id,
        name: runtime.name,
        status: runtime.status,
        heartbeatIntervalMs: runtime.heartbeatIntervalMs,
        owner: runtime.owner,
        version: runtime.version,
        lastHeartbeat
      });

      // Restore health metrics and stats
      const record = registry.getRuntime(runtime.id);
      if (record) {
        record.uptimeSeconds = runtime.uptimeSeconds || 0;
        record.healthMetrics = {
          restartCount: runtime.healthMetrics?.restartCount || 0,
          errorCount: runtime.healthMetrics?.errorCount || 0,
          successCount: runtime.healthMetrics?.successCount || 0,
          memoryUsageBytes: runtime.healthMetrics?.memoryUsageBytes,
          cpuUsagePercent: runtime.healthMetrics?.cpuUsagePercent,
          lastErrorMessage: runtime.healthMetrics?.lastErrorMessage
        };
        // Update registry value explicitly
        registry.updateStatus(runtime.id, runtime.status);
      }
    }

    console.log(`[RuntimeStateStore] Hydrated ${payload.runtimes.length} runtime states successfully.`);
  }
}
