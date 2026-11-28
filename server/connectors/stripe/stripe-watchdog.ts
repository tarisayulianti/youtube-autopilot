/**
 * @file stripe-watchdog.ts
 * @description Ingestion watchdog audit monitoring performance indicators and drift checks on Stripe.
 */

export interface StripeWatchdogAlert {
  id: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message: string;
  timestamp: string;
}

export class StripeWatchdog {
  private alerts: StripeWatchdogAlert[] = [];

  public audit(data: any): StripeWatchdogAlert[] {
    const alerts: StripeWatchdogAlert[] = [];
    const timestamp = new Date().toISOString();

    if (data.churnRate > 5) {
      alerts.push({
        id: `stripe_alert_churn_${Date.now()}`,
        severity: "HIGH",
        message: `High MRR subscription churn rate detected: ${data.churnRate}%`,
        timestamp,
      });
    }

    if (data.mrr === 0) {
      alerts.push({
        id: `stripe_alert_zero_rev_${Date.now()}`,
        severity: "CRITICAL",
        message: "Stripe billing dropout: monthly recurring revenue reached zero.",
        timestamp,
      });
    }

    this.alerts = [...this.alerts, ...alerts].slice(-50); // Keep last 50 alerts
    return alerts;
  }

  public getAlerts(): StripeWatchdogAlert[] {
    return [...this.alerts];
  }

  public clearAlerts(): void {
    this.alerts = [];
  }
}
