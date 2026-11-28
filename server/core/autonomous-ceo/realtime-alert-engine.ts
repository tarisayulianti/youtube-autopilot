export interface RealtimeAlert {
  id: string;
  severity: "INFO" | "WARNING" | "CRITICAL";
  message: string;
  timestamp: string;
}

export class RealtimeAlertEngine {
  private static alerts: RealtimeAlert[] = [];

  public static addAlert(severity: "INFO" | "WARNING" | "CRITICAL", message: string) {
    this.alerts.push({
      id: `alert_${Date.now()}`,
      severity,
      message,
      timestamp: new Date().toISOString()
    });
  }

  public static getActiveAlerts(): RealtimeAlert[] {
    return [...this.alerts];
  }
}
