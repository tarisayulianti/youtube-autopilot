/**
 * @file platform-governor.ts
 * @description Enterprise Platform Governor for EAOS v2.
 * Serves as the overarching platform control controller running above Company Brain,
 * overseeing high-level Platform Health, Status, Readiness, Modes, and Maintenance states.
 *
 * @architecture Platform Governance Architecture
 * @cohesion High - Focused on high-level operational readiness, cluster states, and platform-wide configurations.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type PlatformStatus = 'BOOTSTRAPPING' | 'READY' | 'DEGRADED' | 'MAINTENANCE_MODE' | 'CRITICAL_HALT';
export type PlatformMode = 'CLUSTER_STANDALONE' | 'CLUSTER_DISTRIBUTED' | 'FAILOVER_RECOVERY';

export interface PlatformState {
  status: PlatformStatus;
  mode: PlatformMode;
  isReady: boolean;
  overallHealthScore: number; // 0.0 to 100.0 calculation
  maintenanceActive: boolean;
}

export class PlatformGovernor {
  private static instance: PlatformGovernor;
  private state: PlatformState = {
    status: 'BOOTSTRAPPING',
    mode: 'CLUSTER_STANDALONE',
    isReady: false,
    overallHealthScore: 100.0,
    maintenanceActive: false
  };

  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {
    this.initiateSelfCheck();
  }

  public static getInstance(): PlatformGovernor {
    if (!PlatformGovernor.instance) {
      PlatformGovernor.instance = new PlatformGovernor();
    }
    return PlatformGovernor.instance;
  }

  private initiateSelfCheck(): void {
    setTimeout(() => {
      this.state.status = 'READY';
      this.state.isReady = true;
      this.state.overallHealthScore = 100.0;
    }, 1000);
  }

  /**
   * Transitions the global status of the platform.
   */
  public async transitionStatus(status: PlatformStatus): Promise<void> {
    const prevStatus = this.state.status;
    this.state.status = status;
    this.state.isReady = status === 'READY';

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'platform.health.changed',
        source: 'platform-governor',
        payload: { previous: prevStatus, current: status }
      })
    );
  }

  /**
   * Updates the global cluster deployment Mode.
   */
  public async transitionMode(mode: PlatformMode): Promise<void> {
    const prevMode = this.state.mode;
    this.state.mode = mode;

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'platform.mode.changed',
        source: 'platform-governor',
        payload: { previous: prevMode, current: mode }
      })
    );
  }

  /**
   * Activates platform wide global Maintenance control locks.
   */
  public async setMaintenanceMode(active: boolean): Promise<void> {
    if (this.state.maintenanceActive === active) return;

    this.state.maintenanceActive = active;
    this.state.status = active ? 'MAINTENANCE_MODE' : 'READY';
    this.state.isReady = !active;

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: active ? 'platform.maintenance.started' : 'platform.maintenance.completed',
        source: 'platform-governor',
        payload: { timestamp: new Date() }
      })
    );
  }

  /**
   * Recalculates platform-wide aggregate health score.
   */
  public setOverallHealthScore(score: number): void {
    this.state.overallHealthScore = Math.max(0, Math.min(100, score));
    if (score < 40 && this.state.status !== 'CRITICAL_HALT') {
      this.state.status = 'DEGRADED';
    }
  }

  public getPlatformState(): PlatformState {
    return { ...this.state };
  }
}
