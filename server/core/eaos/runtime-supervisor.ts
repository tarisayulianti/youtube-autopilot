/**
 * @file runtime-supervisor.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Runtime Supervisor.
 * Monitors the life status of all registered runtimes via heartbeats, handles timeouts,
 * triggers automated recovery protocols for failed daemons, and sends/receives events via Event Bus.
 *
 * @architecture Supervisor Component
 * @cohesion High - Exclusively manages daemon lifecycle and health verification.
 * @coupling Medium - Leverages RuntimeRegistry and EventBus.
 */

import { RuntimeRegistry } from './runtime-registry';
import { EventBus } from './event-bus';
import { IRuntime } from './runtime-interface';
import { RuntimeStateStore } from './runtime-state';

export class RuntimeSupervisor {
  private static instance: RuntimeSupervisor;
  private registry = RuntimeRegistry.getInstance();
  private eventBus = EventBus.getInstance();
  private monitoredRuntimes: Map<string, IRuntime> = new Map();
  private supervisionInterval: NodeJS.Timeout | null = null;
  private readonly defaultTimeoutToleranceMs = 15000;
  private lastStatePersistAt = 0;
  private readonly statePersistIntervalMs = 60000;

  private constructor() {
    this.setupEventSubscriptions();
  }

  public static getInstance(): RuntimeSupervisor {
    if (!RuntimeSupervisor.instance) {
      RuntimeSupervisor.instance = new RuntimeSupervisor();
    }
    return RuntimeSupervisor.instance;
  }

  private setupEventSubscriptions(): void {
    // TASK 6: Use EventBus exclusively for asynchronous control loops
    this.eventBus.subscribe('runtime.command.start', async (payload: { id: string }) => {
      console.log(`[RuntimeSupervisor] Received EventBus command 'runtime.command.start' for: ${payload.id}`);
      try {
        await this.startRuntime(payload.id);
      } catch (err) {
        console.error(`[RuntimeSupervisor] Failed to start runtime via EventBus:`, err);
      }
    });

    this.eventBus.subscribe('runtime.command.stop', async (payload: { id: string }) => {
      console.log(`[RuntimeSupervisor] Received EventBus command 'runtime.command.stop' for: ${payload.id}`);
      try {
        await this.stopRuntime(payload.id);
      } catch (err) {
        console.error(`[RuntimeSupervisor] Failed to stop runtime via EventBus:`, err);
      }
    });

    this.eventBus.subscribe('runtime.command.restart', async (payload: { id: string }) => {
      console.log(`[RuntimeSupervisor] Received EventBus command 'runtime.command.restart' for: ${payload.id}`);
      try {
        await this.restartRuntime(payload.id);
      } catch (err) {
        console.error(`[RuntimeSupervisor] Failed to restart runtime via EventBus:`, err);
      }
    });
  }

  // Register and manage a live IRuntime instance
  public registerRuntime(runtime: IRuntime, options: { heartbeatIntervalMs?: number; owner: string; version: string }): void {
    this.monitoredRuntimes.set(runtime.id, runtime);
    this.registry.register({
      id: runtime.id,
      name: runtime.name,
      status: 'idle',
      heartbeatIntervalMs: options.heartbeatIntervalMs || 5000,
      owner: options.owner,
      version: options.version
    });

    this.eventBus.publish('eaos.runtime.registered', { runtimeId: runtime.id, name: runtime.name });
    RuntimeStateStore.getInstance().save(this.registry).catch(err => console.error(err));
  }

  public unregisterRuntime(id: string): void {
    this.monitoredRuntimes.delete(id);
    this.registry.unregister(id);
    this.eventBus.publish('eaos.runtime.unregistered', { runtimeId: id });
    RuntimeStateStore.getInstance().save(this.registry).catch(err => console.error(err));
  }

  // Start a specific runtime
  public async startRuntime(id: string): Promise<void> {
    const runtime = this.monitoredRuntimes.get(id);
    if (!runtime) {
      throw new Error(`[RuntimeSupervisor] Cannot start unregistered runtime: ${id}`);
    }

    try {
      this.registry.updateStatus(id, 'running');
      await runtime.start();
      this.registry.updateHeartbeat(id);
      
      // TASK 5: Every runtime lifecycle must publish events
      this.eventBus.publish('runtime.started', { id, name: runtime.name });
      await RuntimeStateStore.getInstance().save(this.registry);
    } catch (err: any) {
      this.registry.updateStatus(id, 'failed');
      this.registry.updateHeartbeat(id, { errorInc: true, errorMessage: err.message || 'Startup failure' });
      this.eventBus.publish('runtime.failed', { id, name: runtime.name, action: 'start', error: err.message });
      await RuntimeStateStore.getInstance().save(this.registry);
      throw err;
    }
  }

  // Stop a specific runtime
  public async stopRuntime(id: string): Promise<void> {
    const runtime = this.monitoredRuntimes.get(id);
    if (!runtime) return;

    try {
      await runtime.stop();
      this.registry.updateStatus(id, 'stopped');
      
      // TASK 5: Every runtime lifecycle must publish events
      this.eventBus.publish('runtime.stopped', { id, name: runtime.name });
      await RuntimeStateStore.getInstance().save(this.registry);
    } catch (err: any) {
      this.registry.updateStatus(id, 'failed');
      this.registry.updateHeartbeat(id, { errorInc: true, errorMessage: err.message || 'Shutdown failure' });
      this.eventBus.publish('runtime.failed', { id, name: runtime.name, action: 'stop', error: err.message });
      await RuntimeStateStore.getInstance().save(this.registry);
    }
  }

  // Restart a runtime with automatic retry/recovery handling
  public async restartRuntime(id: string): Promise<void> {
    this.registry.updateRestartCount(id);
    const runtime = this.monitoredRuntimes.get(id);
    const name = runtime ? runtime.name : id;
    
    // TASK 5: Every runtime lifecycle must publish events
    this.eventBus.publish('runtime.restarted', { id, name });

    await this.stopRuntime(id);
    await this.startRuntime(id);
  }

  // Start continuous supervisor routine
  public startSupervising(intervalMs: number = 15000): void {
    if (this.supervisionInterval) return;

    this.supervisionInterval = setInterval(() => {
      this.performHealthCheck();
    }, intervalMs);
    console.log('[RuntimeSupervisor] Active health supervision daemon STARTED.');
  }

  public stopSupervising(): void {
    if (this.supervisionInterval) {
      clearInterval(this.supervisionInterval);
      this.supervisionInterval = null;
    }
  }

  // Perform continuous assessment of all registered runtimes
  private performHealthCheck(): void {
    const now = new Date();
    const runtimes = this.registry.listRuntimes();

    for (const record of runtimes) {
      if (record.status !== 'running') continue;

      const tolerance = record.heartbeatIntervalMs + this.defaultTimeoutToleranceMs;
      const elapsedMs = now.getTime() - record.lastHeartbeat.getTime();

      if (elapsedMs > tolerance) {
        console.warn(`[RuntimeSupervisor] Heartbeat missed for runtime: ${record.name} (${record.id}). Elapsed: ${elapsedMs}ms, Tolerance: ${tolerance}ms.`);
        
        // Mark as failed
        this.registry.updateStatus(record.id, 'failed');
        this.registry.updateHeartbeat(record.id, { errorInc: true, errorMessage: 'Heartbeat timeout' });
        
        // Fire timeout alarm event
        this.eventBus.publish('runtime.failed', { id: record.id, name: record.name, error: 'Heartbeat timeout' });

        // Trigger automated self-healing recovery loop
        setImmediate(async () => {
          try {
            console.log(`[RuntimeSupervisor] Attempting automated recovery/restart for runtime: ${record.id}`);
            await this.restartRuntime(record.id);
          } catch (err: any) {
            console.error(`[RuntimeSupervisor] Self-healing recovery restart failed for ${record.id}:`, err);
          }
        });
      } else {
        // Collect real metrics and refresh registry without duplicating runtime.heartbeat event spam
        const runtime = this.monitoredRuntimes.get(record.id);
        if (runtime) {
          const metrics = runtime.getMetrics();
          this.registry.updateHeartbeat(record.id, {
            memoryUsageBytes: metrics.memoryUsageBytes,
            cpuUsagePercent: metrics.cpuUsagePercent
          });
        }
      }
    }

    // Throttle periodic runtime_state.json disk writes to once per minute during healthy operation
    const nowMs = Date.now();
    if (nowMs - this.lastStatePersistAt >= this.statePersistIntervalMs) {
      this.lastStatePersistAt = nowMs;
      RuntimeStateStore.getInstance().save(this.registry).catch(err => console.error('[RuntimeSupervisor] Failed to save runtime state in health check:', err));
    }
  }
}
