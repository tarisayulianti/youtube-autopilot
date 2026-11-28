/**
 * @file metrics-registry.ts
 * @description Metrics Registry for EAOS v2.
 * Maintains schema definitions, metric types (counter, gauge, histogram), labels, tags, and aggregation rules.
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on metric taxonomy definitions, label validation, and registry catalog management.
 */

export type MetricType = 'COUNTER' | 'GAUGE' | 'HISTOGRAM' | 'SUMMARY';

export interface MetricDefinition {
  name: string;
  type: MetricType;
  description: string;
  labels: string[];
  unit: string;
}

export class MetricsRegistry {
  private static instance: MetricsRegistry;
  private registry: Map<string, MetricDefinition> = new Map();

  private constructor() {
    this.registerStandardMetrics();
  }

  public static getInstance(): MetricsRegistry {
    if (!MetricsRegistry.instance) {
      MetricsRegistry.instance = new MetricsRegistry();
    }
    return MetricsRegistry.instance;
  }

  private registerStandardMetrics(): void {
    this.registerMetric({
      name: 'cpu_usage_percentage',
      type: 'GAUGE',
      description: 'Current CPU utilization percentage across cluster nodes',
      labels: ['node_id', 'region'],
      unit: 'percent'
    });
    this.registerMetric({
      name: 'workflow_execution_duration_ms',
      type: 'HISTOGRAM',
      description: 'Latency distribution of EAOS autonomous workflow runs',
      labels: ['workflow_id', 'tenant_id'],
      unit: 'milliseconds'
    });
  }

  public registerMetric(def: MetricDefinition): void {
    this.registry.set(def.name, def);
  }

  public getDefinition(name: string): MetricDefinition | null {
    return this.registry.get(name) || null;
  }

  public listDefinitions(): MetricDefinition[] {
    return Array.from(this.registry.values());
  }
}
