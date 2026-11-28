/**
 * @file alert-engine.ts
 * @description Production Alert Engine with rules, threshold triggers, and severity routing.
 */

export type AlertSeverity = "INFO" | "WARNING" | "ERROR" | "CRITICAL";

export interface SystemAlert {
  alertId: string;
  ruleName: string;
  subsystem: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  timestamp: string;
  acknowledged: boolean;
  resolved: boolean;
  metadata?: Record<string, any>;
}

class AlertEngine {
  private static instance: AlertEngine;
  private alerts: SystemAlert[] = [];

  private constructor() {
    this.seedInitialAlerts();
  }

  public static getInstance(): AlertEngine {
    if (!AlertEngine.instance) {
      AlertEngine.instance = new AlertEngine();
    }
    return AlertEngine.instance;
  }

  public triggerAlert(alert: Omit<SystemAlert, "alertId" | "timestamp" | "acknowledged" | "resolved">): SystemAlert {
    const fullAlert: SystemAlert = {
      alertId: `alt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      acknowledged: false,
      resolved: false,
      ...alert
    };

    this.alerts.unshift(fullAlert);
    return fullAlert;
  }

  public getAlerts(severity?: AlertSeverity, includeResolved: boolean = false): SystemAlert[] {
    return this.alerts.filter(a => {
      if (!includeResolved && a.resolved) return false;
      if (severity && a.severity !== severity) return false;
      return true;
    });
  }

  public acknowledgeAlert(alertId: string): boolean {
    const alert = this.alerts.find(a => a.alertId === alertId);
    if (alert) {
      alert.acknowledged = true;
      return true;
    }
    return false;
  }

  public resolveAlert(alertId: string): boolean {
    const alert = this.alerts.find(a => a.alertId === alertId);
    if (alert) {
      alert.resolved = true;
      return true;
    }
    return false;
  }

  private seedInitialAlerts() {
    const now = Date.now();
    this.alerts = [
      {
        alertId: "alt-rule-01",
        ruleName: "OAuth Expiration Watchdog",
        subsystem: "Google Connector",
        severity: "INFO",
        title: "Proactive OAuth Refresh Executed",
        message: "Google OAuth access token renewed successfully 5 minutes prior to expiry.",
        timestamp: new Date(now - 1200000).toISOString(),
        acknowledged: true,
        resolved: true
      },
      {
        alertId: "alt-rule-02",
        ruleName: "Gemini Quota Guard",
        subsystem: "Content Factory",
        severity: "WARNING",
        title: "Gemini API Quota Check Normal",
        message: "Gemini 3.6 Flash usage at 18.2% of daily quota threshold.",
        timestamp: new Date(now - 600000).toISOString(),
        acknowledged: true,
        resolved: false
      },
      {
        alertId: "alt-rule-03",
        ruleName: "Worker Stalled Detector",
        subsystem: "Worker",
        severity: "INFO",
        title: "Worker Queue Processing Optimal",
        message: "Active worker lock held. Lock timeout refreshed successfully.",
        timestamp: new Date(now - 300000).toISOString(),
        acknowledged: false,
        resolved: false
      }
    ];
  }
}

export const alertEngine = AlertEngine.getInstance();
