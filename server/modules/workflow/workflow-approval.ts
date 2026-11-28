/**
 * @file workflow-approval.ts
 * @description Manages Workflow Approval gates and CEO Executive signoffs.
 */

import { workflowDb, WorkflowApprovalRecord } from "./workflow-db";
import { workflowHistoryLogger } from "./workflow-history";

export class WorkflowApprovalManager {
  private static instance: WorkflowApprovalManager;

  private constructor() {}

  public static getInstance(): WorkflowApprovalManager {
    if (!WorkflowApprovalManager.instance) {
      WorkflowApprovalManager.instance = new WorkflowApprovalManager();
    }
    return WorkflowApprovalManager.instance;
  }

  public createApprovalRequest(
    runId: string,
    workflowId: string,
    stepId: string,
    title: string,
    description: string,
    requestedByUserId: string = "user-iyusyusup_a_gmail_com"
  ): WorkflowApprovalRecord {
    const approvalId = `wf-app-${Date.now()}`;
    const approval: WorkflowApprovalRecord = {
      approvalId,
      runId,
      stepId,
      workflowId,
      title,
      description,
      requestedByUserId,
      status: "PENDING",
      requestedAt: new Date().toISOString()
    };

    workflowDb.approvals.set(approvalId, approval);

    // Update run status to AWAITING_APPROVAL
    const run = workflowDb.runs.get(runId);
    if (run) {
      run.status = "AWAITING_APPROVAL";
      run.updatedAt = new Date().toISOString();
      workflowDb.runs.set(runId, run);
    }

    workflowHistoryLogger.recordEvent(
      runId,
      workflowId,
      "PAUSED",
      `Workflow paused awaiting executive signoff for step '${stepId}': ${title}`
    );

    return approval;
  }

  public decideApproval(
    approvalId: string,
    decision: "APPROVED" | "REJECTED",
    approverUserId: string = "user-iyusyusup_a_gmail_com",
    comment: string = ""
  ): WorkflowApprovalRecord | null {
    const approval = workflowDb.approvals.get(approvalId);
    if (!approval) return null;

    approval.status = decision;
    approval.approverUserId = approverUserId;
    approval.decisionComment = comment;
    approval.decidedAt = new Date().toISOString();

    workflowDb.approvals.set(approvalId, approval);

    const run = workflowDb.runs.get(approval.runId);
    if (run) {
      if (decision === "APPROVED") {
        run.status = "RUNNING";
      } else {
        run.status = "FAILED";
        run.errorDetails = `Approval rejected by ${approverUserId}: ${comment}`;
      }
      run.updatedAt = new Date().toISOString();
      workflowDb.runs.set(approval.runId, run);
    }

    workflowHistoryLogger.recordEvent(
      approval.runId,
      approval.workflowId,
      decision === "APPROVED" ? "RESUMED" : "STEP_FAILED",
      `Approval gate '${approval.stepId}' ${decision} by ${approverUserId}. Comment: ${comment}`
    );

    return approval;
  }

  public getPendingApprovals(): WorkflowApprovalRecord[] {
    return Array.from(workflowDb.approvals.values()).filter(a => a.status === "PENDING");
  }
}

export const workflowApprovalManager = WorkflowApprovalManager.getInstance();
