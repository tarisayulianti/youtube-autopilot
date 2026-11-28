/**
 * @file security-monitor.ts
 * @description Enterprise Security Monitor for EAOS v2.
 * Monitors real-time authentication failures, authorization failures, suspicious access patterns, and abnormal behavior telemetry.
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on real-time security events monitoring, error rate tracking, and threshold alerts.
 */

export interface SecurityEventMetric {
  eventType: 'AUTH_FAILURE' | 'ACCESS_DENIED' | 'SUSPICIOUS_IP' | 'ABNORMAL_VOLUME';
  tenantId: string;
  identityId?: string;
  count: number;
  lastDetectedAt: Date;
}

export class SecurityMonitor {
  private static instance: SecurityMonitor;
  private metrics: Map<string, SecurityEventMetric> = new Map();

  private constructor() {}

  public static getInstance(): SecurityMonitor {
    if (!SecurityMonitor.instance) {
      SecurityMonitor.instance = new SecurityMonitor();
    }
    return SecurityMonitor.instance;
  }

  /**
   * Records a security telemetry event occurrence.
   */
  public recordFailure(
    eventType: SecurityEventMetric['eventType'],
    tenantId: string,
    identityId?: string
  ): SecurityEventMetric {
    const key = `${eventType}:${tenantId}:${identityId || 'anonymous'}`;
    const existing = this.metrics.get(key);

    const metric: SecurityEventMetric = {
      eventType,
      tenantId,
      identityId,
      count: (existing ? existing.count : 0) + 1,
      lastDetectedAt: new Date()
    };

    this.metrics.set(key, metric);
    return metric;
  }

  public listMetrics(): SecurityEventMetric[] {
    return Array.from(this.metrics.values());
  }
}
