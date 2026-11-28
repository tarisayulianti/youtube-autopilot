/**
 * @file service-registry.ts
 * @description Enterprise Service Registry for EAOS v2.
 * Maintains a live directory of every microservice/subsystem within the platform,
 * managing their runtime status, metadata, owner, runtime, health status, capabilities, and namespace.
 *
 * @architecture Enterprise Service Mesh
 * @cohesion High - Strictly focuses on service registration, state updates, and schema validation.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type ServiceStatus = 'ACTIVE' | 'PAUSED' | 'THROTTLED' | 'DISABLED' | 'MAINTENANCE';

export interface RegisteredService {
  id: string;
  name: string;
  version: string;
  owner: string;
  runtime: string; // e.g. Node.js, Python, Golang, Bun
  healthStatus: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  dependencies: string[];
  capabilities: string[];
  namespace: string;
  role: string;
  status: ServiceStatus;
  lastHeartbeat: Date;
  loadWeight: number; // For weighted load balancing
}

export class ServiceRegistry {
  private static instance: ServiceRegistry;
  private services: Map<string, RegisteredService> = new Map();
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {}

  public static getInstance(): ServiceRegistry {
    if (!ServiceRegistry.instance) {
      ServiceRegistry.instance = new ServiceRegistry();
    }
    return ServiceRegistry.instance;
  }

  /**
   * Registers a new service or updates an existing service registration inside the mesh.
   */
  public async register(service: Omit<RegisteredService, 'lastHeartbeat'>): Promise<RegisteredService> {
    const entry: RegisteredService = {
      ...service,
      lastHeartbeat: new Date()
    };

    const isNew = !this.services.has(entry.id);
    this.services.set(entry.id, entry);

    // Emit appropriate event
    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: isNew ? 'service.registered' : 'service.updated',
        source: 'service-registry',
        payload: {
          serviceId: entry.id,
          name: entry.name,
          version: entry.version,
          namespace: entry.namespace,
          status: entry.status
        }
      })
    );

    return entry;
  }

  /**
   * Unregisters a service from the active mesh directory.
   */
  public async unregister(id: string): Promise<boolean> {
    const service = this.services.get(id);
    if (!service) return false;

    this.services.delete(id);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'service.disabled',
        source: 'service-registry',
        payload: { serviceId: id, action: 'UNREGISTERED' }
      })
    );

    return true;
  }

  /**
   * Performs heartbeat validation, updating last seen timestamp.
   */
  public updateHeartbeat(id: string, healthStatus: RegisteredService['healthStatus'] = 'HEALTHY'): void {
    const service = this.services.get(id);
    if (service) {
      service.lastHeartbeat = new Date();
      service.healthStatus = healthStatus;
      this.services.set(id, service);
    }
  }

  /**
   * Retreives a registered service by its primary identifier.
   */
  public getService(id: string): RegisteredService | null {
    return this.services.get(id) || null;
  }

  /**
   * Returns all active services inside the registry.
   */
  public listAll(): RegisteredService[] {
    return Array.from(this.services.values());
  }
}
