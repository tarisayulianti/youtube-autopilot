/**
 * @file reconciliation-watchdog.ts
 * @description Monitors findings and generates reconciliation alerts.
 */

import { ReconciliationFinding } from "./reconciliation-engine";

export interface ReconciliationAlert {
  id: string;
  findingId: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message: string;
  timestamp: string;
}

export class ReconciliationWatchdog {
  private static alerts: ReconciliationAlert[] = [];

  public static audit(findings: ReconciliationFinding[]): ReconciliationAlert[] {
    const newAlerts: ReconciliationAlert[] = [];
    const timestamp = new Date().toISOString();

    for (const finding of findings) {
      if (finding.severity === "HIGH" || finding.severity === "CRITICAL") {
        newAlerts.push({
          id: `recon_alert_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          findingId: finding.id,
          severity: finding.severity,
          message: `Reconciliation anomaly: ${finding.description}. Delta: ${finding.delta.toFixed(2)}`,
          timestamp,
        });
      }
    }

    this.alerts = [...newAlerts, ...this.alerts].slice(0, 100);
    return newAlerts;
  }

  public static getAlerts(): ReconciliationAlert[] {
    return [...this.alerts];
  }
}
