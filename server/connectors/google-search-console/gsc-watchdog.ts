/**
 * @file gsc-watchdog.ts
 * @description Ingestion watchdog audit monitoring performance indicators and drift checks on GSC.
 */

export interface GSCWatchdogAlert {
  id: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message: string;
  timestamp: string;
}

export class GSCWatchdog {
  private alerts: GSCWatchdogAlert[] = [];

  public audit(data: any): GSCWatchdogAlert[] {
    const alerts: GSCWatchdogAlert[] = [];
    const timestamp = new Date().toISOString();

    if (data.averagePosition > 30) {
      alerts.push({
        id: `gsc_alert_position_${Date.now()}`,
        severity: "MEDIUM",
        message: `Average search rank position dropped: #${data.averagePosition}`,
        timestamp,
      });
    }

    if (data.clicks === 0) {
      alerts.push({
        id: `gsc_alert_zero_clicks_${Date.now()}`,
        severity: "HIGH",
        message: "Google Search Console alert: organic traffic clicks reached zero.",
        timestamp,
      });
    }

    this.alerts = [...this.alerts, ...alerts].slice(-50); // Keep last 50 alerts
    return alerts;
  }

  public getAlerts(): GSCWatchdogAlert[] {
    return [...this.alerts];
  }

  public clearAlerts(): void {
    this.alerts = [];
  }
}
