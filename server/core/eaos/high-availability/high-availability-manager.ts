/**
 * @file high-availability-manager.ts
 * @description Enterprise High Availability Manager for EAOS v2.
 * Oversees daemon service health monitoring, automatic failover states, recovery triggers,
 * retry strategies, and circuit breakers.
 *
 * @architecture High Availability Infrastructure
 * @cohesion High - Focused on circuit breaking, health monitoring, and system uptime.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type CircuitBreakerState = 'CLOSED' | 'HALF_OPEN' | 'OPEN';

export interface ServiceHealthReport {
  serviceName: string;
  status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  consecutiveFailures: number;
  circuitState: CircuitBreakerState;
  availabilityScore: number; // 0.0 to 100.0 score
}

export class HighAvailabilityManager {
  private static instance: HighAvailabilityManager;
  private services: Map<string, ServiceHealthReport> = new Map();
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {}

  public static getInstance(): HighAvailabilityManager {
    if (!HighAvailabilityManager.instance) {
      HighAvailabilityManager.instance = new HighAvailabilityManager();
    }
    return HighAvailabilityManager.instance;
  }

  /**
   * Registers or updates a tracked service profile.
   */
  public registerService(serviceName: string): void {
    if (!this.services.has(serviceName)) {
      this.services.set(serviceName, {
        serviceName,
        status: 'HEALTHY',
        consecutiveFailures: 0,
        circuitState: 'CLOSED',
        availabilityScore: 100.0
      });
    }
  }

  /**
   * Logs a successful service operation, cooling down circuit states if Half-Open.
   */
  public recordSuccess(serviceName: string): void {
    const service = this.services.get(serviceName);
    if (!service) return;

    service.consecutiveFailures = 0;
    service.status = 'HEALTHY';
    service.availabilityScore = Math.min(100.0, service.availabilityScore + 5.0);

    if (service.circuitState === 'HALF_OPEN') {
      service.circuitState = 'CLOSED';
    }
  }

  /**
   * Logs a service failure, escalating circuit breaker to OPEN if thresholds are exceeded.
   */
  public async recordFailure(serviceName: string): Promise<void> {
    const service = this.services.get(serviceName);
    if (!service) return;

    service.consecutiveFailures++;
    service.availabilityScore = Math.max(0.0, service.availabilityScore - 15.0);

    if (service.consecutiveFailures >= 3) {
      service.status = 'UNHEALTHY';
      
      if (service.circuitState !== 'OPEN') {
        service.circuitState = 'OPEN';

        // Trigger automatic failover telemetry
        await this.eventDispatcher.publish(
          createEnterpriseEvent({
            type: 'cluster.failover.started',
            source: 'high-availability-manager',
            payload: { serviceName, reason: 'CONSECUTIVE_FAILURES_THRESHOLD' }
          })
        );
      }
    } else {
      service.status = 'DEGRADED';
    }
  }

  /**
   * Checks if an operation can be safely executed through the service circuit breaker.
   */
  public canExecute(serviceName: string): boolean {
    const service = this.services.get(serviceName);
    if (!service) return true;

    if (service.circuitState === 'OPEN') {
      return false; // Circuit is open. Refuse executions to allow service breathing room.
    }
    return true;
  }

  /**
   * Executes a callback operation using configured retry rules and circuit breakers.
   */
  public async executeWithRetry<T>(serviceName: string, operation: () => Promise<T>, retries = 3): Promise<T> {
    this.registerService(serviceName);

    if (!this.canExecute(serviceName)) {
      throw new Error(`[HighAvailability] Execution rejected for service ${serviceName} because circuit breaker is OPEN.`);
    }

    let attempt = 0;
    while (attempt < retries) {
      try {
        const result = await operation();
        this.recordSuccess(serviceName);
        return result;
      } catch (err) {
        attempt++;
        await this.recordFailure(serviceName);

        if (attempt >= retries) {
          throw err;
        }
        // exponential backoff delay before retry
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 100));
      }
    }

    throw new Error(`Execution failed after ${retries} attempts.`);
  }

  /**
   * Returns complete health dashboard metrics.
   */
  public getHealthReports(): ServiceHealthReport[] {
    return Array.from(this.services.values());
  }
}
