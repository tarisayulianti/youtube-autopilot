/**
 * @file region-manager.ts
 * @description Enterprise Region Manager for EAOS v2.
 * Oversees multi-region registration, activation, maintenance, health status tracking, and dynamic regional failovers.
 *
 * @architecture Global Geo-Distributed Infrastructure Layer
 * @cohesion High - Focused on regional registration, health monitoring, failover state transitions, and priority routing.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type RegionStatus = 'ACTIVE' | 'MAINTENANCE' | 'DEGRADED' | 'FAILED' | 'OFFLINE';

export interface RegionConfig {
  id: string; // e.g., 'us-east-1', 'eu-west-1', 'ap-southeast-1'
  name: string;
  provider: 'GCP' | 'AWS' | 'AZURE' | 'ON_PREM';
  status: RegionStatus;
  priority: number; // 1 = highest
  latencyMs: number;
  healthScore: number; // 0-100
  isPrimary: boolean;
}

export class RegionManager {
  private static instance: RegionManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private regions: Map<string, RegionConfig> = new Map();

  private constructor() {
    this.seedDefaultRegions();
  }

  public static getInstance(): RegionManager {
    if (!RegionManager.instance) {
      RegionManager.instance = new RegionManager();
    }
    return RegionManager.instance;
  }

  private seedDefaultRegions(): void {
    const defaults: RegionConfig[] = [
      { id: 'us-central1', name: 'US Central (Iowa)', provider: 'GCP', status: 'ACTIVE', priority: 1, latencyMs: 12, healthScore: 100, isPrimary: true },
      { id: 'europe-west1', name: 'Europe West (Belgium)', provider: 'GCP', status: 'ACTIVE', priority: 2, latencyMs: 85, healthScore: 99, isPrimary: false },
      { id: 'asia-southeast1', name: 'Asia Southeast (Singapore)', provider: 'GCP', status: 'ACTIVE', priority: 3, latencyMs: 175, healthScore: 98, isPrimary: false }
    ];

    for (const reg of defaults) {
      this.regions.set(reg.id, reg);
    }
  }

  /**
   * Registers a new cloud or edge region in the global mesh.
   */
  public async registerRegion(reg: RegionConfig): Promise<RegionConfig> {
    this.regions.set(reg.id, reg);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'global.region.registered',
        source: 'region-manager',
        payload: { regionId: reg.id, name: reg.name, provider: reg.provider, isPrimary: reg.isPrimary }
      })
    );

    return reg;
  }

  /**
   * Triggers a regional failover when a region degrades or fails.
   */
  public async triggerFailover(failedRegionId: string, targetRegionId: string): Promise<boolean> {
    const failedReg = this.regions.get(failedRegionId);
    const targetReg = this.regions.get(targetRegionId);

    if (!failedReg || !targetReg) return false;

    failedReg.status = 'FAILED';
    failedReg.isPrimary = false;
    failedReg.healthScore = 0;

    targetReg.isPrimary = true;
    targetReg.status = 'ACTIVE';

    this.regions.set(failedRegionId, failedReg);
    this.regions.set(targetRegionId, targetReg);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'global.region.failed',
        source: 'region-manager',
        payload: { failedRegionId, failoverTargetRegionId: targetRegionId }
      })
    );

    return true;
  }

  /**
   * Recovers a previously failed region.
   */
  public async recoverRegion(regionId: string): Promise<RegionConfig | null> {
    const reg = this.regions.get(regionId);
    if (!reg) return null;

    reg.status = 'ACTIVE';
    reg.healthScore = 100;
    this.regions.set(regionId, reg);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'global.region.recovered',
        source: 'region-manager',
        payload: { regionId, name: reg.name }
      })
    );

    return reg;
  }

  public getRegion(id: string): RegionConfig | null {
    return this.regions.get(id) || null;
  }

  public listRegions(): RegionConfig[] {
    return Array.from(this.regions.values());
  }
}
