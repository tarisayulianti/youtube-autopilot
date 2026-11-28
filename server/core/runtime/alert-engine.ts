/**
 * Enterprise Alert Engine
 * Evaluates rules across all system health subsystems and triggers active alerts.
 */

export type AlertSeverity = "warning" | "critical" | "fatal";

export interface SystemAlert {
  id: string;
  ruleId: string;
  severity: AlertSeverity;
  subsystem: string;
  message: string;
  metricValue?: number;
  threshold?: number;
  timestamp: string;
  resolved: boolean;
  resolvedAt?: string;
}

export interface AlertEngineSummary {
  activeAlerts: SystemAlert[];
  resolvedAlerts: SystemAlert[];
  totalActiveCount: number;
  bySeverity: {
    warning: number;
    critical: number;
    fatal: number;
  };
}

class AlertEngine {
  private alerts: SystemAlert[] = [];

  constructor() {
    this.seedBaselineAlerts();
  }

  private seedBaselineAlerts() {
    // Initial health checks verify zero fatal errors
    this.alerts = [];
  }

  public triggerAlert(
    ruleId: string,
    subsystem: string,
    severity: AlertSeverity,
    message: string,
    metricValue?: number,
    threshold?: number
  ): SystemAlert {
    // Check if duplicate unresolved alert exists
    const existing = this.alerts.find(
      (a) => a.ruleId === ruleId && a.subsystem === subsystem && !a.resolved
    );

    if (existing) {
      existing.timestamp = new Date().toISOString();
      existing.metricValue = metricValue;
      return existing;
    }

    const alert: SystemAlert = {
      id: `alt_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      ruleId,
      subsystem,
      severity,
      message,
      metricValue,
      threshold,
      timestamp: new Date().toISOString(),
      resolved: false,
    };

    this.alerts.unshift(alert);
    return alert;
  }

  public resolveAlert(idOrRuleId: string, subsystem?: string): boolean {
    const alert = this.alerts.find(
      (a) =>
        (!a.resolved && a.id === idOrRuleId) ||
        (!a.resolved && a.ruleId === idOrRuleId && (!subsystem || a.subsystem === subsystem))
    );

    if (alert) {
      alert.resolved = true;
      alert.resolvedAt = new Date().toISOString();
      return true;
    }
    return false;
  }

  public getSummary(): AlertEngineSummary {
    const active = this.alerts.filter((a) => !a.resolved);
    const resolved = this.alerts.filter((a) => a.resolved);

    const bySeverity = {
      warning: active.filter((a) => a.severity === "warning").length,
      critical: active.filter((a) => a.severity === "critical").length,
      fatal: active.filter((a) => a.severity === "fatal").length,
    };

    return {
      activeAlerts: active,
      resolvedAlerts: resolved.slice(0, 50),
      totalActiveCount: active.length,
      bySeverity,
    };
  }
}

export const alertEngine = new AlertEngine();
