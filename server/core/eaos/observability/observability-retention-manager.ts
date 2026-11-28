/**
 * @file observability-retention-manager.ts
 * @description Observability Retention Manager for EAOS v2.
 * Controls retention lifespan windows for metrics (30d), trace spans (14d), error logs (90d), and executive reports (365d).
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on data expiration policies, automated purge scheduling, and retention compliance.
 */

export interface RetentionPolicy {
  metricsRetentionDays: number;
  tracesRetentionDays: number;
  logsRetentionDays: number;
  reportsRetentionDays: number;
}

export class ObservabilityRetentionManager {
  private static instance: ObservabilityRetentionManager;
  private policy: RetentionPolicy = {
    metricsRetentionDays: 30,
    tracesRetentionDays: 14,
    logsRetentionDays: 90,
    reportsRetentionDays: 365
  };

  private constructor() {}

  public static getInstance(): ObservabilityRetentionManager {
    if (!ObservabilityRetentionManager.instance) {
      ObservabilityRetentionManager.instance = new ObservabilityRetentionManager();
    }
    return ObservabilityRetentionManager.instance;
  }

  public getPolicy(): RetentionPolicy {
    return this.policy;
  }

  public updatePolicy(newPolicy: Partial<RetentionPolicy>): RetentionPolicy {
    this.policy = { ...this.policy, ...newPolicy };
    return this.policy;
  }
}
