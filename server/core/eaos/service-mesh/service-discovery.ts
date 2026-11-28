/**
 * @file service-discovery.ts
 * @description Dynamic Service Discovery registry for EAOS v2.
 * Allows modules to resolve and locate registered services dynamically without hardcoded class or system imports.
 *
 * @architecture Enterprise Service Mesh
 * @cohesion High - Strictly focuses on querying, filtering, and locating mesh services.
 */

import { ServiceRegistry, RegisteredService } from './service-registry';

export class ServiceDiscovery {
  private static instance: ServiceDiscovery;
  private registry = ServiceRegistry.getInstance();

  private constructor() {}

  public static getInstance(): ServiceDiscovery {
    if (!ServiceDiscovery.instance) {
      ServiceDiscovery.instance = new ServiceDiscovery();
    }
    return ServiceDiscovery.instance;
  }

  /**
   * Discovers service registrations matching a given functional capability.
   */
  public findByCapability(capability: string): RegisteredService[] {
    return this.registry.listAll().filter(s => 
      s.capabilities.map(c => c.toLowerCase()).includes(capability.toLowerCase()) && s.status === 'ACTIVE'
    );
  }

  /**
   * Discovers service registrations grouped in a common platform namespace.
   */
  public findByNamespace(namespace: string): RegisteredService[] {
    return this.registry.listAll().filter(s => 
      s.namespace.toLowerCase() === namespace.toLowerCase() && s.status === 'ACTIVE'
    );
  }

  /**
   * Discovers service registrations satisfying a system deployment role.
   */
  public findByRole(role: string): RegisteredService[] {
    return this.registry.listAll().filter(s => 
      s.role.toLowerCase() === role.toLowerCase() && s.status === 'ACTIVE'
    );
  }

  /**
   * Discovers service registrations compiled on a specific runtime stack.
   */
  public findByRuntime(runtime: string): RegisteredService[] {
    return this.registry.listAll().filter(s => 
      s.runtime.toLowerCase() === runtime.toLowerCase() && s.status === 'ACTIVE'
    );
  }

  /**
   * Resolves a single healthiest active service instance by capability, sorting by healthStatus or weight.
   */
  public resolveHealthyInstance(capability: string): RegisteredService | null {
    const candidates = this.findByCapability(capability);
    const healthyCandidates = candidates.filter(s => s.healthStatus === 'HEALTHY');
    
    if (healthyCandidates.length > 0) {
      return healthyCandidates[0];
    }
    
    const degradedCandidates = candidates.filter(s => s.healthStatus === 'DEGRADED');
    if (degradedCandidates.length > 0) {
      return degradedCandidates[0];
    }
    
    return null;
  }
}
