/**
 * @file lifecycle-manager.ts
 * @description EAOS v2 Company Brain Lifecycle Manager.
 * Orchestrates global operating system bootstrap, heartbeat, health verifications, and graceful terminations.
 *
 * @architecture Enterprise Operating System Kernel
 * @cohesion High - Strictly coordinates startup, heartbeat monitoring, and shutdowns.
 * @coupling Low - Interfaces asynchronously via EventDispatcher.
 *
 * Purpose:
 *   Standardizes system state transitions, health checking loop routines, and fail-safe shutdowns.
 *
 * Responsibilities:
 *   - Orchestrate startup, initializations, and runtime registrations.
 *   - Periodically trigger and log heartbeats and health verifications.
 *   - Coordinate graceful terminations, recovery cascades, and node restarts.
 *
 * Dependencies:
 *   - event-contract.ts
 *   - event-dispatcher.ts
 *   - event-scheduler.ts
 *
 * Lifecycle:
 *   - Initialized at system startup. Standard DI registration in Kernel.
 */

import { EventDispatcher } from '../event-dispatcher';
import { EventScheduler } from '../event-scheduler';
import { createEnterpriseEvent } from '../event-contract';

export type SystemLifecycleState = 'uninitialized' | 'booting' | 'healthy' | 'degraded' | 'terminating' | 'terminated';

export class LifecycleManager {
  private static instance: LifecycleManager;
  private dispatcher: EventDispatcher;
  private scheduler: EventScheduler;
  private systemState: SystemLifecycleState = 'uninitialized';
  private registeredRuntimes: Set<string> = new Set();
  private heartbeatIntervalId?: string;

  constructor(
    dispatcher: EventDispatcher = EventDispatcher.getInstance(),
    scheduler: EventScheduler = EventScheduler.getInstance()
  ) {
    this.dispatcher = dispatcher;
    this.scheduler = scheduler;
  }

  public static getInstance(): LifecycleManager {
    if (!LifecycleManager.instance) {
      LifecycleManager.instance = new LifecycleManager();
    }
    return LifecycleManager.instance;
  }

  /**
   * Orchestrates system-wide boots.
   */
  public async boot(): Promise<void> {
    if (this.systemState !== 'uninitialized' && this.systemState !== 'terminated') {
      console.warn('[LifecycleManager] System is already booted or in intermediate state.');
      return;
    }

    this.systemState = 'booting';
    
    // Publish booting event
    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.lifecycle.booting',
      source: 'company-brain.lifecycle-manager',
      payload: { timestamp: new Date().toISOString() }
    }));

    // Trigger internal initializations
    this.systemState = 'healthy';

    // Start heartbeat polling interval using standard EventScheduler
    const heartbeatEvent = createEnterpriseEvent({
      type: 'company_brain.lifecycle.heartbeat',
      source: 'company-brain.lifecycle-manager',
      payload: {}
    });
    this.heartbeatIntervalId = this.scheduler.scheduleRecurring(heartbeatEvent, 30000); // Every 30s

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.lifecycle.healthy',
      source: 'company-brain.lifecycle-manager',
      payload: { activeRuntimes: Array.from(this.registeredRuntimes) }
    }));
  }

  /**
   * Registers a new running subsystem/runtime
   */
  public registerRuntime(runtimeId: string): void {
    this.registeredRuntimes.add(runtimeId);
    this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.lifecycle.runtime_registered',
      source: 'company-brain.lifecycle-manager',
      payload: { runtimeId }
    })).catch(err => {
      console.error(`[LifecycleManager] Failed runtime register event publication: ${runtimeId}`, err);
    });
  }

  /**
   * Verifies overall system health states
   */
  public async verifyHealth(): Promise<{ status: SystemLifecycleState; activeRuntimes: number }> {
    const isDegraded = this.registeredRuntimes.size === 0;
    
    if (isDegraded && this.systemState === 'healthy') {
      this.systemState = 'degraded';
      await this.dispatcher.publish(createEnterpriseEvent({
        type: 'company_brain.lifecycle.degraded',
        source: 'company-brain.lifecycle-manager',
        priority: 'high',
        payload: { reason: 'No runtimes active in registry.' }
      }));
    } else if (!isDegraded && this.systemState === 'degraded') {
      this.systemState = 'healthy';
      await this.dispatcher.publish(createEnterpriseEvent({
        type: 'company_brain.lifecycle.healthy',
        source: 'company-brain.lifecycle-manager',
        payload: { activeRuntimes: Array.from(this.registeredRuntimes) }
      }));
    }

    return {
      status: this.systemState,
      activeRuntimes: this.registeredRuntimes.size
    };
  }

  /**
   * Orchestrates graceful system-wide shutdowns.
   */
  public async shutdown(): Promise<void> {
    this.systemState = 'terminating';

    // Cancel active heartbeat interval tasks
    if (this.heartbeatIntervalId) {
      this.scheduler.cancel(this.heartbeatIntervalId);
    }

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.lifecycle.terminating',
      source: 'company-brain.lifecycle-manager',
      payload: { activeRuntimesCount: this.registeredRuntimes.size }
    }));

    // Perform cleanup and clear runtimes registry
    this.registeredRuntimes.clear();
    this.systemState = 'terminated';

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.lifecycle.terminated',
      source: 'company-brain.lifecycle-manager',
      payload: {}
    }));
  }

  public getSystemState(): SystemLifecycleState {
    return this.systemState;
  }
}
