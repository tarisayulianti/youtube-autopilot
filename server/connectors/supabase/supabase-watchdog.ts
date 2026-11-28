/**
 * @file supabase-watchdog.ts
 * @description Ingestion watchdog audit monitoring performance indicators and drift checks on Supabase.
 */

export interface SupabaseWatchdogAlert {
  id: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message: string;
  timestamp: string;
}

export class SupabaseWatchdog {
  private alerts: SupabaseWatchdogAlert[] = [];

  public audit(data: any): SupabaseWatchdogAlert[] {
    const alerts: SupabaseWatchdogAlert[] = [];
    const timestamp = new Date().toISOString();

    if (data.apiLatencyMs > 200) {
      alerts.push({
        id: `supabase_alert_latency_${Date.now()}`,
        severity: "HIGH",
        message: `High database query response latency detected: ${data.apiLatencyMs}ms`,
        timestamp,
      });
    }

    if (data.activeConnections > 100) {
      alerts.push({
        id: `supabase_alert_connections_${Date.now()}`,
        severity: "MEDIUM",
        message: `Connection pool depletion risk: ${data.activeConnections} active connections`,
        timestamp,
      });
    }

    this.alerts = [...this.alerts, ...alerts].slice(-50); // Keep last 50 alerts
    return alerts;
  }

  public getAlerts(): SupabaseWatchdogAlert[] {
    return [...this.alerts];
  }

  public clearAlerts(): void {
    this.alerts = [];
  }
}
