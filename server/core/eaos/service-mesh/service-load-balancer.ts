/**
 * @file service-load-balancer.ts
 * @description Dynamic Service Load Balancer for EAOS v2.
 * Supports Round Robin, Least Loaded, Priority Based, Weighted, and Sticky Session strategies.
 *
 * @architecture Enterprise Service Mesh
 * @cohesion High - Strictly focuses on selecting target service nodes from a candidate list using standard balancing algorithms.
 */

import { RegisteredService } from './service-registry';
import { ServiceHealthManager } from './service-health-manager';

export type LoadBalancerStrategy = 'ROUND_ROBIN' | 'LEAST_LOADED' | 'PRIORITY_BASED' | 'WEIGHTED' | 'STICKY_SESSION';

export class ServiceLoadBalancer {
  private static instance: ServiceLoadBalancer;
  private roundRobinIndices: Map<string, number> = new Map(); // capability -> current index
  private stickySessions: Map<string, string> = new Map(); // sessionId -> serviceId
  private healthManager = ServiceHealthManager.getInstance();

  private constructor() {}

  public static getInstance(): ServiceLoadBalancer {
    if (!ServiceLoadBalancer.instance) {
      ServiceLoadBalancer.instance = new ServiceLoadBalancer();
    }
    return ServiceLoadBalancer.instance;
  }

  /**
   * Selects an optimal service node from the candidates based on the requested balancing strategy.
   */
  public selectNode(
    candidates: RegisteredService[],
    strategy: LoadBalancerStrategy,
    context?: { capability: string; sessionId?: string }
  ): RegisteredService | null {
    if (candidates.length === 0) return null;
    if (candidates.length === 1) return candidates[0];

    switch (strategy) {
      case 'ROUND_ROBIN':
        return this.selectRoundRobin(candidates, context?.capability || 'default_region');
      case 'LEAST_LOADED':
        return this.selectLeastLoaded(candidates);
      case 'PRIORITY_BASED':
        return this.selectPriorityBased(candidates);
      case 'WEIGHTED':
        return this.selectWeighted(candidates);
      case 'STICKY_SESSION':
        return this.selectStickySession(candidates, context?.sessionId || 'default_session');
      default:
        return candidates[0];
    }
  }

  private selectRoundRobin(candidates: RegisteredService[], capability: string): RegisteredService {
    const currentIndex = this.roundRobinIndices.get(capability) ?? 0;
    const nextIndex = (currentIndex + 1) % candidates.length;
    this.roundRobinIndices.set(capability, nextIndex);
    return candidates[currentIndex];
  }

  private selectLeastLoaded(candidates: RegisteredService[]): RegisteredService {
    // Determine load based on latency / error rates from health database, fallback to CPU
    return [...candidates].sort((a, b) => {
      const hA = this.healthManager.getHealth(a.id)?.metrics;
      const hB = this.healthManager.getHealth(b.id)?.metrics;
      
      const loadA = hA ? hA.cpuUsage + (hA.latencyMs * 0.1) : 50;
      const loadB = hB ? hB.cpuUsage + (hB.latencyMs * 0.1) : 50;
      
      return loadA - loadB;
    })[0];
  }

  private selectPriorityBased(candidates: RegisteredService[]): RegisteredService {
    // Pick the healthiest node with highest role priority
    return [...candidates].sort((a, b) => {
      const healthA = this.healthManager.getHealth(a.id)?.healthScore ?? 100;
      const healthB = this.healthManager.getHealth(b.id)?.healthScore ?? 100;
      return healthB - healthA; // Healthiest first
    })[0];
  }

  private selectWeighted(candidates: RegisteredService[]): RegisteredService {
    // Weighted Random Selection
    const totalWeight = candidates.reduce((sum, s) => sum + (s.loadWeight || 1), 0);
    let random = Math.random() * totalWeight;

    for (const service of candidates) {
      const weight = service.loadWeight || 1;
      if (random < weight) {
        return service;
      }
      random -= weight;
    }

    return candidates[0];
  }

  private selectStickySession(candidates: RegisteredService[], sessionId: string): RegisteredService {
    const existingServiceId = this.stickySessions.get(sessionId);
    if (existingServiceId) {
      const matched = candidates.find(s => s.id === existingServiceId);
      if (matched && matched.status === 'ACTIVE') {
        return matched;
      }
    }

    // Fallback to picking round robin and pinning it
    const selected = this.selectRoundRobin(candidates, 'sticky_fallback');
    this.stickySessions.set(sessionId, selected.id);
    return selected;
  }
}
