/**
 * @file workflow-health.ts
 * @description Evaluates operational health, failure rates, queue backlog, and runner readiness.
 */

import { workflowDb, WorkflowHealthStatus } from "./workflow-db";
import { workflowQueue } from "./workflow-queue";

export class WorkflowHealthChecker {
  private static instance: WorkflowHealthChecker;

  private constructor() {}

  public static getInstance(): WorkflowHealthChecker {
    if (!WorkflowHealthChecker.instance) {
      WorkflowHealthChecker.instance = new WorkflowHealthChecker();
    }
    return WorkflowHealthChecker.instance;
  }

  public getHealthStatus(): WorkflowHealthStatus {
    const allRuns = Array.from(workflowDb.runs.values());
    const failedRuns = allRuns.filter(r => r.status === "FAILED").length;
    const totalRuns = allRuns.length;
    const failedRunRatePct = totalRuns > 0 ? Math.round((failedRuns / totalRuns) * 100) : 0;
    const queueDepth = workflowQueue.getQueueDepth();

    const overallScore = Math.max(0, 100 - failedRunRatePct * 2 - queueDepth * 5);
    const status = overallScore >= 90 ? "HEALTHY" : overallScore >= 70 ? "DEGRADED" : "CRITICAL";

    return {
      overallScore,
      status,
      activeRunnersCount: 4,
      queueDepth,
      activeWorkflowsCount: workflowDb.workflows.size,
      failedRunRatePct,
      timestamp: new Date().toISOString()
    };
  }
}

export const workflowHealthChecker = WorkflowHealthChecker.getInstance();
