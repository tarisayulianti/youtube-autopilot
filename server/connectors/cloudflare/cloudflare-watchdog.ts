/**
 * @file cloudflare-watchdog.ts
 * @description Ingestion watchdog audit monitoring performance indicators and drift checks on Cloudflare.
 */

export interface CloudflareWatchdogAlert {
  id: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message: string;
  timestamp: string;
}

export class CloudflareWatchdog {
  private alerts: CloudflareWatchdogAlert[] = [];

  public audit(data: any): CloudflareWatchdogAlert[] {
    const alerts: CloudflareWatchdogAlert[] = [];
    const timestamp = new Date().toISOString();

    if (data.cachedPercent < 60) {
      alerts.push({
        id: `cloudflare_alert_cache_${Date.now()}`,
        severity: "MEDIUM",
        message: `Edge cache efficiency dropped below target threshold: ${data.cachedPercent}%`,
        timestamp,
      });
    }

    if (data.threatsBlocked > 2500) {
      alerts.push({
        id: `cloudflare_alert_threats_${Date.now()}`,
        severity: "HIGH",
        message: `DDoS/security threat mitigation spike: ${data.threatsBlocked} events blocked`,
        timestamp,
      });
    }

    this.alerts = [...this.alerts, ...alerts].slice(-50); // Keep last 50 alerts
    return alerts;
  }

  public getAlerts(): CloudflareWatchdogAlert[] {
    return [...this.alerts];
  }

  public clearAlerts(): void {
    this.alerts = [];
  }
}
