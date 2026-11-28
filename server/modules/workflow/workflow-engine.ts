/**
 * @file workflow-engine.ts
 * @description Master Workflow Automation Engine managing lifecycles, execution triggers, retries, pause/resume, cancel, & clones.
 */

import { workflowDb, WorkflowDefinition, WorkflowRun } from "./workflow-db";
import { workflowValidator } from "./workflow-validator";
import { workflowRunner } from "./workflow-runner";
import { workflowQueue } from "./workflow-queue";
import { workflowHistoryLogger } from "./workflow-history";

class WorkflowEngine {
  private static instance: WorkflowEngine;

  private constructor() {}

  public static getInstance(): WorkflowEngine {
    if (!WorkflowEngine.instance) {
      WorkflowEngine.instance = new WorkflowEngine();
    }
    return WorkflowEngine.instance;
  }

  public getWorkflows(organizationId: string = "org-default-001"): WorkflowDefinition[] {
    return Array.from(workflowDb.workflows.values()).filter(w => w.organizationId === organizationId);
  }

  public getWorkflowById(workflowId: string): WorkflowDefinition | null {
    return workflowDb.workflows.get(workflowId) || null;
  }

  public createWorkflow(definition: Partial<WorkflowDefinition>): WorkflowDefinition {
    const validation = workflowValidator.validateWorkflow(definition);
    if (!validation.isValid) {
      throw new Error(`Workflow Validation Failed: ${validation.errors.join("; ")}`);
    }

    const workflowId = definition.workflowId || `wf-${Date.now()}`;
    const workflow: WorkflowDefinition = {
      workflowId,
      organizationId: definition.organizationId || "org-default-001",
      workspaceId: definition.workspaceId || "ws-default-prod",
      channelId: definition.channelId || "chan-master-001",
      name: definition.name!,
      description: definition.description || "",
      version: 1,
      triggerType: definition.triggerType || "MANUAL",
      triggerConfig: definition.triggerConfig || {},
      steps: definition.steps || [],
      status: "ACTIVE",
      createdById: definition.createdById || "user-iyusyusup_a_gmail_com",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    workflowDb.workflows.set(workflowId, workflow);
    return workflow;
  }

  public updateWorkflow(workflowId: string, updates: Partial<WorkflowDefinition>): WorkflowDefinition | null {
    const existing = workflowDb.workflows.get(workflowId);
    if (!existing) return null;

    const updated: WorkflowDefinition = {
      ...existing,
      ...updates,
      version: existing.version + 1,
      updatedAt: new Date().toISOString()
    };

    workflowDb.workflows.set(workflowId, updated);
    return updated;
  }

  public deleteWorkflow(workflowId: string): boolean {
    return workflowDb.workflows.delete(workflowId);
  }

  public triggerWorkflow(
    workflowId: string,
    inputPayload: Record<string, any> = {},
    priority: "HIGH" | "MEDIUM" | "LOW" | "EMERGENCY" = "MEDIUM"
  ): WorkflowRun {
    const wf = workflowDb.workflows.get(workflowId);
    if (!wf) {
      throw new Error(`Workflow '${workflowId}' not found.`);
    }

    const runId = `run-${Date.now()}`;
    const run: WorkflowRun = {
      runId,
      workflowId,
      workflowVersion: wf.version,
      organizationId: wf.organizationId,
      workspaceId: wf.workspaceId,
      channelId: wf.channelId,
      status: "PENDING",
      inputPayload,
      retryCount: 0,
      maxRetries: 3,
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    workflowDb.runs.set(runId, run);
    workflowQueue.enqueue(runId, workflowId, priority);

    // Immediately trigger runner asynchronously
    setTimeout(() => {
      workflowRunner.executeRun(runId);
    }, 100);

    return run;
  }

  public retryRun(runId: string): WorkflowRun | null {
    const run = workflowDb.runs.get(runId);
    if (!run) return null;

    run.retryCount += 1;
    run.status = "PENDING";
    run.updatedAt = new Date().toISOString();
    workflowDb.runs.set(runId, run);

    workflowHistoryLogger.recordEvent(runId, run.workflowId, "RETRIED", `Manual retry initiated (Attempt ${run.retryCount})`);
    workflowRunner.executeRun(runId);

    return run;
  }

  public pauseRun(runId: string): WorkflowRun | null {
    const run = workflowDb.runs.get(runId);
    if (!run) return null;

    run.status = "PAUSED";
    run.updatedAt = new Date().toISOString();
    workflowDb.runs.set(runId, run);

    workflowHistoryLogger.recordEvent(runId, run.workflowId, "PAUSED", "Workflow execution manually paused");
    return run;
  }

  public resumeRun(runId: string): WorkflowRun | null {
    const run = workflowDb.runs.get(runId);
    if (!run) return null;

    run.status = "RUNNING";
    run.updatedAt = new Date().toISOString();
    workflowDb.runs.set(runId, run);

    workflowHistoryLogger.recordEvent(runId, run.workflowId, "RESUMED", "Workflow execution manually resumed");
    workflowRunner.executeRun(runId);
    return run;
  }

  public cancelRun(runId: string): WorkflowRun | null {
    const run = workflowDb.runs.get(runId);
    if (!run) return null;

    run.status = "CANCELLED";
    run.completedAt = new Date().toISOString();
    run.updatedAt = new Date().toISOString();
    workflowDb.runs.set(runId, run);

    workflowHistoryLogger.recordEvent(runId, run.workflowId, "CANCELLED", "Workflow run cancelled by user");
    return run;
  }

  public cloneWorkflow(workflowId: string, newName?: string): WorkflowDefinition | null {
    const source = workflowDb.workflows.get(workflowId);
    if (!source) return null;

    const newId = `wf-clone-${Date.now()}`;
    const clone: WorkflowDefinition = {
      ...source,
      workflowId: newId,
      name: newName || `Copy of ${source.name}`,
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    workflowDb.workflows.set(newId, clone);
    return clone;
  }
}

export const workflowEngine = WorkflowEngine.getInstance();
