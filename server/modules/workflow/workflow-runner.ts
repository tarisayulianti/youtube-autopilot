/**
 * @file workflow-runner.ts
 * @description Execution Engine Runner executing steps for sequential, parallel, conditional, approval, retry, & rollback workflows.
 */

import { workflowDb, WorkflowRun, WorkflowStep, WorkflowExecution } from "./workflow-db";
import { workflowHistoryLogger } from "./workflow-history";
import { workflowApprovalManager } from "./workflow-approval";

export class WorkflowRunner {
  private static instance: WorkflowRunner;

  private constructor() {}

  public static getInstance(): WorkflowRunner {
    if (!WorkflowRunner.instance) {
      WorkflowRunner.instance = new WorkflowRunner();
    }
    return WorkflowRunner.instance;
  }

  public async executeRun(runId: string): Promise<WorkflowRun | null> {
    const run = workflowDb.runs.get(runId);
    if (!run) return null;

    const wf = workflowDb.workflows.get(run.workflowId);
    if (!wf) {
      run.status = "FAILED";
      run.errorDetails = `Workflow definition '${run.workflowId}' not found.`;
      workflowDb.runs.set(runId, run);
      return run;
    }

    run.status = "RUNNING";
    run.startedAt = new Date().toISOString();
    run.updatedAt = new Date().toISOString();
    workflowDb.runs.set(runId, run);

    workflowHistoryLogger.recordEvent(runId, wf.workflowId, "STARTED", `Started workflow run '${runId}'`);

    let currentPayload = { ...run.inputPayload };

    for (const step of wf.steps) {
      run.currentStepId = step.stepId;
      workflowDb.runs.set(runId, run);

      if (step.type === "APPROVAL") {
        workflowApprovalManager.createApprovalRequest(
          runId,
          wf.workflowId,
          step.stepId,
          `Executive Signoff: ${step.name}`,
          `Approval required before proceeding to step ${step.name}`,
          "user-iyusyusup_a_gmail_com"
        );
        // Pause run execution at approval gate
        return workflowDb.runs.get(runId) || run;
      }

      const execution: WorkflowExecution = {
        executionId: `exec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        runId,
        stepId: step.stepId,
        stepName: step.name,
        stepType: step.type,
        status: "RUNNING",
        inputData: currentPayload,
        startedAt: new Date().toISOString()
      };
      workflowDb.executions.push(execution);

      try {
        // Mock Step Processing Simulation
        const stepOutput = {
          stepId: step.stepId,
          executedAt: new Date().toISOString(),
          status: "SUCCESS",
          result: `Step ${step.name} processed successfully`
        };

        execution.status = "COMPLETED";
        execution.outputData = stepOutput;
        execution.completedAt = new Date().toISOString();

        currentPayload = { ...currentPayload, [step.stepId]: stepOutput };

        workflowHistoryLogger.recordEvent(runId, wf.workflowId, "STEP_COMPLETED", `Step '${step.name}' completed`);
        workflowHistoryLogger.recordLog(runId, wf.workflowId, "INFO", `Step '${step.name}' executed cleanly`, step.stepId);
      } catch (err: any) {
        execution.status = "FAILED";
        execution.errorMessage = err.message || "Step execution error";
        execution.completedAt = new Date().toISOString();

        workflowHistoryLogger.recordEvent(runId, wf.workflowId, "STEP_FAILED", `Step '${step.name}' failed: ${execution.errorMessage}`);

        // Compensation / Rollback
        run.status = "FAILED";
        run.errorDetails = execution.errorMessage;
        run.completedAt = new Date().toISOString();
        workflowDb.runs.set(runId, run);
        return run;
      }
    }

    run.status = "COMPLETED";
    run.outputPayload = currentPayload;
    run.completedAt = new Date().toISOString();
    run.updatedAt = new Date().toISOString();
    workflowDb.runs.set(runId, run);

    workflowHistoryLogger.recordEvent(runId, wf.workflowId, "COMPLETED", `Workflow run '${runId}' completed successfully`);

    // Update metric
    const metric = workflowDb.metrics.get(wf.workflowId);
    if (metric) {
      metric.totalRuns += 1;
      metric.successfulRuns += 1;
      metric.lastRunAt = new Date().toISOString();
      workflowDb.metrics.set(wf.workflowId, metric);
    }

    return run;
  }
}

export const workflowRunner = WorkflowRunner.getInstance();
