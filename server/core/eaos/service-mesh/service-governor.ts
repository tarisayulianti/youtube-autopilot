/**
 * @file service-governor.ts
 * @description Enterprise Service Governor for EAOS v2.
 * Serves as the global control controller enabling admin actions to pause, resume,
 * throttle, drain, disable, or transition services to maintenance state modes.
 *
 * @architecture Enterprise Service Mesh
 * @cohesion High - Focused on command orchestration and administrative status transformations.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';
import { ServiceRegistry, ServiceStatus } from './service-registry';

export class ServiceGovernor {
  private static instance: ServiceGovernor;
  private registry = ServiceRegistry.getInstance();
  private eventDispatcher = EventDispatcher.getInstance();
  private throttledServices: Map<string, number> = new Map(); // serviceId -> concurrency limit

  private constructor() {}

  public static getInstance(): ServiceGovernor {
    if (!ServiceGovernor.instance) {
      ServiceGovernor.instance = new ServiceGovernor();
    }
    return ServiceGovernor.instance;
  }

  /**
   * Transition a service status state.
   */
  public async transitionStatus(serviceId: string, status: ServiceStatus): Promise<boolean> {
    const service = this.registry.getService(serviceId);
    if (!service) return false;

    service.status = status;
    await this.registry.register(service);

    if (status === 'DISABLED') {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'service.disabled',
          source: 'service-governor',
          payload: { serviceId, status }
        })
      );
    } else {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'service.enabled',
          source: 'service-governor',
          payload: { serviceId, status }
        })
      );
    }

    return true;
  }

  /**
   * Throttles a service execution route by establishing maximum allowed concurrent requests limit.
   */
  public async throttleService(serviceId: string, maxConcurrency: number): Promise<void> {
    this.throttledServices.set(serviceId, maxConcurrency);
    await this.transitionStatus(serviceId, 'THROTTLED');
  }

  /**
   * Resumes a throttled or paused service back to full active operational status.
   */
  public async resumeService(serviceId: string): Promise<void> {
    this.throttledServices.delete(serviceId);
    await this.transitionStatus(serviceId, 'ACTIVE');
  }

  /**
   * Gracefully drains all active tasks before setting service state to paused or disabled.
   */
  public async drainService(serviceId: string, timeoutMs = 15000): Promise<boolean> {
    const service = this.registry.getService(serviceId);
    if (!service) return false;

    // Transition to MAINTENANCE state first
    await this.transitionStatus(serviceId, 'MAINTENANCE');

    // Simulate draining queue loops
    await new Promise(resolve => setTimeout(resolve, Math.min(1000, timeoutMs)));

    // Transition to DISABLED state
    await this.transitionStatus(serviceId, 'DISABLED');
    return true;
  }

  /**
   * Checks if an execution is allowed under current throttle settings.
   */
  public isExecutionAllowed(serviceId: string, currentConcurrency: number): boolean {
    const service = this.registry.getService(serviceId);
    if (!service || service.status === 'DISABLED' || service.status === 'MAINTENANCE') {
      return false;
    }

    if (service.status === 'THROTTLED') {
      const limit = this.throttledServices.get(serviceId) ?? Infinity;
      return currentConcurrency < limit;
    }

    return service.status === 'ACTIVE';
  }
}
