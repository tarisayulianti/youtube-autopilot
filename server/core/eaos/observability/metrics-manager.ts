/**
 * @file metrics-manager.ts
 * @description Central Metrics Authority for EAOS v2.
 * Oversees metric collection lifecycles, metric definition registrations, and periodic telemetry aggregation.
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on central metrics management, metric state tracking, and metric update event dispatching.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface MetricSnapshot {
  metricName: string;
  value: number;
  tags: Record<string, string>;
  timestamp: Date;
}

export class MetricsManager {
  private static instance: MetricsManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private metricSnapshots: Map<string, MetricSnapshot> = new Map();

  private constructor() {
    this.seedDefaultMetrics();
  }

  public static getInstance(): MetricsManager {
    if (!MetricsManager.instance) {
      MetricsManager.instance = new MetricsManager();
    }
    return MetricsManager.instance;
  }

  private seedDefaultMetrics(): void {
    this.metricSnapshots.set('eaos_system_health', {
      metricName: 'eaos_system_health',
      value: 100,
      tags: { env: 'production', cluster: 'global-01' },
      timestamp: new Date()
    });
  }

  /**
   * Records or updates a metric value snapshot.
   */
  public async recordMetric(metricName: string, value: number, tags: Record<string, string> = {}): Promise<MetricSnapshot> {
    const snapshot: MetricSnapshot = {
      metricName,
      value,
      tags,
      timestamp: new Date()
    };

    this.metricSnapshots.set(metricName, snapshot);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'observability.metrics.updated',
        source: 'metrics-manager',
        payload: { metricName, value, tags }
      })
    );

    return snapshot;
  }

  public getSnapshot(metricName: string): MetricSnapshot | null {
    return this.metricSnapshots.get(metricName) || null;
  }

  public listSnapshots(): MetricSnapshot[] {
    return Array.from(this.metricSnapshots.values());
  }
}
