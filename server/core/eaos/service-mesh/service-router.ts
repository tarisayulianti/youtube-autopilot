/**
 * @file service-router.ts
 * @description Dynamic Service Router for EAOS v2.
 * Coordinates request routing between services, including direct routing, broadcast routing,
 * priority routing, fallback, and retry wrappers.
 *
 * @architecture Enterprise Service Mesh
 * @cohesion High - Focused entirely on message forwarding, load balance routing, and fallbacks.
 */

import { ServiceDiscovery } from './service-discovery';
import { RegisteredService } from './service-registry';

export type RouteType = 'DIRECT' | 'BROADCAST' | 'PRIORITY' | 'FALLBACK';

export interface RouteRequest {
  type: RouteType;
  targetCapability: string;
  payload: any;
  priorityLevel?: number; // Higher number means higher priority
  retryLimit?: number;
}

export class ServiceRouter {
  private static instance: ServiceRouter;
  private discovery = ServiceDiscovery.getInstance();

  private constructor() {}

  public static getInstance(): ServiceRouter {
    if (!ServiceRouter.instance) {
      ServiceRouter.instance = new ServiceRouter();
    }
    return ServiceRouter.instance;
  }

  /**
   * Routes a request utilizing specified topology rules, fallback chains, and retry controls.
   */
  public async route(request: RouteRequest): Promise<any> {
    const retryCount = request.retryLimit ?? 3;
    let attempt = 0;

    while (attempt < retryCount) {
      attempt++;
      try {
        switch (request.type) {
          case 'DIRECT':
            return await this.routeDirect(request.targetCapability, request.payload);
          case 'BROADCAST':
            return await this.routeBroadcast(request.targetCapability, request.payload);
          case 'PRIORITY':
            return await this.routePriority(request.targetCapability, request.payload);
          case 'FALLBACK':
            return await this.routeFallback(request.targetCapability, request.payload);
          default:
            throw new Error(`[ServiceRouter] Unsupported RouteType: ${request.type}`);
        }
      } catch (err) {
        if (attempt >= retryCount) {
          throw new Error(`[ServiceRouter] Routing failed after ${attempt} attempts: ${(err as Error).message}`);
        }
        // Small backoff before retry
        await new Promise(resolve => setTimeout(resolve, attempt * 100));
      }
    }
  }

  private async routeDirect(capability: string, payload: any): Promise<any> {
    const instance = this.discovery.resolveHealthyInstance(capability);
    if (!instance) {
      throw new Error(`[ServiceRouter] No healthy instance found for capability: ${capability}`);
    }
    
    // Simulate direct invocation wrapper
    return { success: true, serviceId: instance.id, action: 'DIRECT_INVOCATION', payload };
  }

  private async routeBroadcast(capability: string, payload: any): Promise<any[]> {
    const instances = this.discovery.findByCapability(capability);
    if (instances.length === 0) {
      throw new Error(`[ServiceRouter] No instances found for broadcast capability: ${capability}`);
    }

    const results = [];
    for (const inst of instances) {
      results.push({ success: true, serviceId: inst.id, action: 'BROADCAST_INVOCATION', payload });
    }
    return results;
  }

  private async routePriority(capability: string, payload: any): Promise<any> {
    const instances = this.discovery.findByCapability(capability);
    if (instances.length === 0) {
      throw new Error(`[ServiceRouter] No instances found for priority routing: ${capability}`);
    }

    // Sort by loadWeight descending (assuming higher weight represents higher priority resources)
    const sorted = [...instances].sort((a, b) => b.loadWeight - a.loadWeight);
    const primary = sorted[0];

    return { success: true, serviceId: primary.id, action: 'PRIORITY_INVOCATION', priorityWeight: primary.loadWeight, payload };
  }

  private async routeFallback(capability: string, payload: any): Promise<any> {
    const instances = this.discovery.findByCapability(capability);
    if (instances.length === 0) {
      throw new Error(`[ServiceRouter] No instances found for fallback routing: ${capability}`);
    }

    // Attempt to invoke the absolute healthiest, falling back to degraded ones if they fail
    const sortedByHealth = [...instances].sort((a, b) => {
      const score = { HEALTHY: 3, DEGRADED: 2, UNHEALTHY: 1, ACTIVE: 3, PAUSED: 1, THROTTLED: 1, DISABLED: 0, MAINTENANCE: 0 };
      return (score[b.healthStatus] || 0) - (score[a.healthStatus] || 0);
    });

    for (const inst of sortedByHealth) {
      if (inst.status === 'ACTIVE' && inst.healthStatus !== 'UNHEALTHY') {
        return { success: true, serviceId: inst.id, action: 'FALLBACK_INVOCATION_SUCCESS', payload };
      }
    }

    throw new Error(`[ServiceRouter] All fallback targets for capability ${capability} are completely unhealthy.`);
  }
}
