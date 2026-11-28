/**
 * @file github-watchdog.ts
 * @description Ingestion watchdog audit monitoring performance indicators and drift checks on GitHub.
 */

export interface GitHubWatchdogAlert {
  id: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message: string;
  timestamp: string;
}

export class GitHubWatchdog {
  private alerts: GitHubWatchdogAlert[] = [];

  public audit(data: any): GitHubWatchdogAlert[] {
    const alerts: GitHubWatchdogAlert[] = [];
    const timestamp = new Date().toISOString();

    if (data.workflowsSuccessRate < 90) {
      alerts.push({
        id: `github_alert_workflows_${Date.now()}`,
        severity: "HIGH",
        message: `CI/CD workflow success rate dropped: ${data.workflowsSuccessRate}%`,
        timestamp,
      });
    }

    if (data.issues > 100) {
      alerts.push({
        id: `github_alert_issues_${Date.now()}`,
        severity: "MEDIUM",
        message: `Abnormally high backlog queue size: ${data.issues} open issues`,
        timestamp,
      });
    }

    this.alerts = [...this.alerts, ...alerts].slice(-50); // Keep last 50 alerts
    return alerts;
  }

  public getAlerts(): GitHubWatchdogAlert[] {
    return [...this.alerts];
  }

  public clearAlerts(): void {
    this.alerts = [];
  }
}
