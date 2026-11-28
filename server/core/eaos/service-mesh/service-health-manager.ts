/**
 * @file service-health-manager.ts
 * @description Enterprise Service Health Manager for EAOS v2.
 * Monitors real-time service health, metrics (CPU, Memory, Latency, Availability, Restart Count, Error Rate, Response Time),
 * and computes overall health scores dynamically.
 *
 * @architecture Enterprise Service Mesh
 * @cohesion High - Focused on collecting and computing health reports for mesh services.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface ServiceMetrics {
  cpuUsage: number; // Percentage 0 - 100
  memoryUsageMb: number;
  latencyMs: number;
  availabilityPct: number; // 0 - 100
  restartCount: number;
  errorRatePct: number; // 0 - 100
  responseTimeMs: number;
}

export interface ServiceHealthMetrics {
  serviceId: string;
  metrics: ServiceMetrics;
  healthScore: number; // Calculated score between 0.0 and 100.0
  updatedAt: Date;
}

export class ServiceHealthManager {
  private static instance: ServiceHealthManager;
  private healthDatabase: Map<string, ServiceHealthMetrics> = new Map();
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {}

  public static getInstance(): ServiceHealthManager {
    if (!ServiceHealthManager.instance) {
      ServiceHealthManager.instance = new ServiceHealthManager();
    }
    return ServiceHealthManager.instance;
  }

  /**
   * Reports live metrics for a specific service ID and triggers re-calculations.
   */
  public async reportMetrics(serviceId: string, metrics: ServiceMetrics): Promise<ServiceHealthMetrics> {
    const healthScore = this.calculateHealthScore(metrics);
    const report: ServiceHealthMetrics = {
      serviceId,
      metrics,
      healthScore,
      updatedAt: new Date()
    };

    const previousReport = this.healthDatabase.get(serviceId);
    this.healthDatabase.set(serviceId, report);

    // Emit event if status state transitioned significantly
    if (!previousReport || (previousReport.healthScore >= 50 && healthScore < 50)) {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'service.failed',
          source: 'service-health-manager',
          payload: { serviceId, healthScore, errorRate: metrics.errorRatePct }
        })
      );
    } else if (previousReport && previousReport.healthScore < 50 && healthScore >= 50) {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'service.recovered',
          source: 'service-health-manager',
          payload: { serviceId, healthScore }
        })
      );
    }

    return report;
  }

  /**
   * Performs weighted mathematical scoring to calculate overall health.
   */
  private calculateHealthScore(metrics: ServiceMetrics): number {
    // Start at 100 and deduct based on unhealthy indices
    let score = 100;

    // CPU penalty (>80% usage)
    if (metrics.cpuUsage > 80) score -= (metrics.cpuUsage - 80) * 0.5;
    // Latency penalty (>500ms)
    if (metrics.latencyMs > 500) score -= Math.min(20, (metrics.latencyMs - 500) * 0.05);
    // Error Rate penalty
    score -= metrics.errorRatePct * 1.5;
    // Availability penalty
    score -= (100 - metrics.availabilityPct) * 1.2;
    // Restarts penalty
    score -= Math.min(15, metrics.restartCount * 3.0);

    return Math.max(0, Math.min(100, Math.round(score)));
  }

  /**
   * Retrieves current health records for a service.
   */
  public getHealth(serviceId: string): ServiceHealthMetrics | null {
    return this.healthDatabase.get(serviceId) || null;
  }

  /**
   * Lists all monitored service health scores.
   */
  public listAllHealth(): ServiceHealthMetrics[] {
    return Array.from(this.healthDatabase.values());
  }
}
