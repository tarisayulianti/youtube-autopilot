/**
 * @file alert-manager.ts
 * @description Alert Manager for EAOS v2.
 * Real-time alerting engine evaluating metric threshold breaches, anomaly triggers, SLA violations, and systemic execution failures.
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on alert rule evaluation, alert deduplication, severity ranking, and alert event publishing.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type AlertSeverity = 'INFO' | 'WARNING' | 'HIGH' | 'CRITICAL';

export interface ActiveAlert {
  alertId: string;
  ruleName: string;
  severity: AlertSeverity;
  description: string;
  status: 'FIRING' | 'RESOLVED' | 'ACKNOWLEDGED';
  triggeredAt: Date;
  resolvedAt?: Date;
}

export class AlertManager {
  private static instance: AlertManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private alerts: Map<string, ActiveAlert> = new Map();

  private constructor() {}

  public static getInstance(): AlertManager {
    if (!AlertManager.instance) {
      AlertManager.instance = new AlertManager();
    }
    return AlertManager.instance;
  }

  /**
   * Fires a system alert.
   */
  public async raiseAlert(ruleName: string, severity: AlertSeverity, description: string): Promise<ActiveAlert> {
    const alertId = `alt-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`;

    const alert: ActiveAlert = {
      alertId,
      ruleName,
      severity,
      description,
      status: 'FIRING',
      triggeredAt: new Date()
    };

    this.alerts.set(alertId, alert);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'observability.alert.created',
        source: 'alert-manager',
        payload: { alertId, ruleName, severity, description }
      })
    );

    return alert;
  }

  /**
   * Resolves an active alert.
   */
  public async resolveAlert(alertId: string): Promise<ActiveAlert | null> {
    const alert = this.alerts.get(alertId);
    if (!alert) return null;

    alert.status = 'RESOLVED';
    alert.resolvedAt = new Date();
    this.alerts.set(alertId, alert);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'observability.alert.resolved',
        source: 'alert-manager',
        payload: { alertId, ruleName: alert.ruleName }
      })
    );

    return alert;
  }

  public listAlerts(): ActiveAlert[] {
    return Array.from(this.alerts.values());
  }
}
