/**
 * @file replication-monitor.ts
 * @description Enterprise Replication Monitor for EAOS v2.
 * Tracks global multi-region replication lag, queue size backlogs, sync throughput, failed replica nodes, and health alarms.
 *
 * @architecture Global Geo-Distributed Infrastructure Layer
 * @cohesion High - Focused on real-time replication lag telemetry, queue backlog monitoring, and lag threshold alert triggers.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface ReplicationLagMetric {
  sourceRegion: string;
  targetRegion: string;
  lagMs: number;
  pendingQueueSize: number;
  throughputKbps: number;
  failedReplicaCount: number;
  healthStatus: 'HEALTHY' | 'LAGGING' | 'CRITICAL';
  updatedAt: Date;
}

export class ReplicationMonitor {
  private static instance: ReplicationMonitor;
  private eventDispatcher = EventDispatcher.getInstance();
  private metrics: Map<string, ReplicationLagMetric> = new Map();

  private constructor() {
    this.seedDefaultMetrics();
  }

  public static getInstance(): ReplicationMonitor {
    if (!ReplicationMonitor.instance) {
      ReplicationMonitor.instance = new ReplicationMonitor();
    }
    return ReplicationMonitor.instance;
  }

  private seedDefaultMetrics(): void {
    this.updateMetric('us-central1', 'europe-west1', 12, 0, 12500, 0);
    this.updateMetric('us-central1', 'asia-southeast1', 45, 2, 8500, 0);
  }

  /**
   * Updates replication lag telemetry for a regional replication pipeline.
   */
  public async updateMetric(
    sourceRegion: string,
    targetRegion: string,
    lagMs: number,
    pendingQueueSize = 0,
    throughputKbps = 10000,
    failedReplicaCount = 0
  ): Promise<ReplicationLagMetric> {
    const key = `${sourceRegion}->${targetRegion}`;
    const healthStatus: ReplicationLagMetric['healthStatus'] =
      lagMs > 10000 || failedReplicaCount > 2 ? 'CRITICAL' : lagMs > 1000 ? 'LAGGING' : 'HEALTHY';

    const metric: ReplicationLagMetric = {
      sourceRegion,
      targetRegion,
      lagMs,
      pendingQueueSize,
      throughputKbps,
      failedReplicaCount,
      healthStatus,
      updatedAt: new Date()
    };

    this.metrics.set(key, metric);

    if (healthStatus !== 'HEALTHY') {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'replication.lag.detected',
          source: 'replication-monitor',
          payload: { sourceRegion, targetRegion, lagMs, healthStatus, pendingQueueSize }
        })
      );
    }

    return metric;
  }

  public getMetric(sourceRegion: string, targetRegion: string): ReplicationLagMetric | null {
    const key = `${sourceRegion}->${targetRegion}`;
    return this.metrics.get(key) || null;
  }

  public listMetrics(): ReplicationLagMetric[] {
    return Array.from(this.metrics.values());
  }
}
