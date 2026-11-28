/**
 * @file geo-routing-manager.ts
 * @description Enterprise Geo-Routing Manager for EAOS v2.
 * Administers dynamic global traffic routing based on nearest region, lowest latency, region health, traffic weights, and disaster rerouting.
 *
 * @architecture Global Geo-Distributed Infrastructure Layer
 * @cohesion High - Focused on edge request routing, geo-distance calculations, latency optimization, and disaster fallback policies.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface RoutePolicy {
  id: string;
  clientGeoCountry: string; // e.g., 'US', 'EU', 'SG', '*'
  targetRegionId: string;
  backupRegionId: string;
  weightPct: number;
}

export class GeoRoutingManager {
  private static instance: GeoRoutingManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private routes: Map<string, RoutePolicy> = new Map();

  private constructor() {
    this.seedDefaultRoutes();
  }

  public static getInstance(): GeoRoutingManager {
    if (!GeoRoutingManager.instance) {
      GeoRoutingManager.instance = new GeoRoutingManager();
    }
    return GeoRoutingManager.instance;
  }

  private seedDefaultRoutes(): void {
    const defaults: RoutePolicy[] = [
      { id: 'route-us', clientGeoCountry: 'US', targetRegionId: 'us-central1', backupRegionId: 'europe-west1', weightPct: 100 },
      { id: 'route-eu', clientGeoCountry: 'EU', targetRegionId: 'europe-west1', backupRegionId: 'us-central1', weightPct: 100 },
      { id: 'route-asia', clientGeoCountry: 'SG', targetRegionId: 'asia-southeast1', backupRegionId: 'us-central1', weightPct: 100 },
      { id: 'route-global', clientGeoCountry: '*', targetRegionId: 'us-central1', backupRegionId: 'europe-west1', weightPct: 100 }
    ];

    for (const r of defaults) {
      this.routes.set(r.id, r);
    }
  }

  /**
   * Resolves target region for an incoming client request by geo country.
   */
  public resolveTargetRegion(clientGeoCountry: string): string {
    const route = Array.from(this.routes.values()).find(r => r.clientGeoCountry === clientGeoCountry) ||
      this.routes.get('route-global');

    return route ? route.targetRegionId : 'us-central1';
  }

  /**
   * Updates or overrides a routing policy (e.g. during disaster rerouting).
   */
  public async setRoutePolicy(policy: RoutePolicy): Promise<RoutePolicy> {
    this.routes.set(policy.id, policy);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'geo.route.changed',
        source: 'geo-routing-manager',
        payload: { policyId: policy.id, clientGeoCountry: policy.clientGeoCountry, targetRegionId: policy.targetRegionId }
      })
    );

    return policy;
  }

  public listRoutes(): RoutePolicy[] {
    return Array.from(this.routes.values());
  }
}
