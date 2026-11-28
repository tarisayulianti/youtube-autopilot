/**
 * @file ga4-watchdog.ts
 * @description Ingestion watchdog audit monitoring performance indicators and drift checks on GA4.
 */

export interface GA4WatchdogAlert {
  id: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message: string;
  timestamp: string;
}

export class GA4Watchdog {
  private alerts: GA4WatchdogAlert[] = [];

  public audit(data: any): GA4WatchdogAlert[] {
    const alerts: GA4WatchdogAlert[] = [];
    const timestamp = new Date().toISOString();

    if (data.bounceRate > 80) {
      alerts.push({
        id: `ga4_alert_bounce_${Date.now()}`,
        severity: "HIGH",
        message: `Abnormally high bounce rate detected: ${data.bounceRate}%`,
        timestamp,
      });
    }

    if (data.activeUsers === 0) {
      alerts.push({
        id: `ga4_alert_dropout_${Date.now()}`,
        severity: "CRITICAL",
        message: "Google Analytics 4 traffic dropout: zero active users detected.",
        timestamp,
      });
    }

    this.alerts = [...this.alerts, ...alerts].slice(-50); // Keep last 50 alerts
    return alerts;
  }

  public getAlerts(): GA4WatchdogAlert[] {
    return [...this.alerts];
  }

  public clearAlerts(): void {
    this.alerts = [];
  }
}
