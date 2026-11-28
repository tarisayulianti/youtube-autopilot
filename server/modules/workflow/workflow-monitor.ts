/**
 * @file workflow-monitor.ts
 * @description Real-time Telemetry Monitor aggregating metrics, active executions, & node states.
 */

import { workflowDb } from "./workflow-db";
import { workflowHealthChecker } from "./workflow-health";

export class WorkflowMonitor {
  private static instance: WorkflowMonitor;

  private constructor() {}

  public static getInstance(): WorkflowMonitor {
    if (!WorkflowMonitor.instance) {
      WorkflowMonitor.instance = new WorkflowMonitor();
    }
    return WorkflowMonitor.instance;
  }

  public getDashboardTelemetry() {
    const health = workflowHealthChecker.getHealthStatus();
    const activeRuns = Array.from(workflowDb.runs.values()).filter(r => r.status === "RUNNING" || r.status === "AWAITING_APPROVAL");
    const completedRuns = Array.from(workflowDb.runs.values()).filter(r => r.status === "COMPLETED");
    const failedRuns = Array.from(workflowDb.runs.values()).filter(r => r.status === "FAILED");
    const pendingApprovals = Array.from(workflowDb.approvals.values()).filter(a => a.status === "PENDING");

    return {
      health,
      summary: {
        totalWorkflows: workflowDb.workflows.size,
        totalRuns: workflowDb.runs.size,
        activeRunsCount: activeRuns.length,
        completedRunsCount: completedRuns.length,
        failedRunsCount: failedRuns.length,
        pendingApprovalsCount: pendingApprovals.length
      },
      activeRuns,
      completedRuns,
      failedRuns,
      pendingApprovals,
      recentHistory: workflowDb.history.slice(0, 30),
      recentLogs: workflowDb.logs.slice(0, 50)
    };
  }
}

export const workflowMonitor = WorkflowMonitor.getInstance();
