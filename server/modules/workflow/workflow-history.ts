/**
 * @file workflow-history.ts
 * @description Append-only History and Audit Trail Logger for Workflows.
 */

import { workflowDb, WorkflowHistoryRecord, WorkflowLogRecord } from "./workflow-db";

export class WorkflowHistoryLogger {
  private static instance: WorkflowHistoryLogger;

  private constructor() {}

  public static getInstance(): WorkflowHistoryLogger {
    if (!WorkflowHistoryLogger.instance) {
      WorkflowHistoryLogger.instance = new WorkflowHistoryLogger();
    }
    return WorkflowHistoryLogger.instance;
  }

  public recordEvent(
    runId: string,
    workflowId: string,
    event: "STARTED" | "STEP_COMPLETED" | "STEP_FAILED" | "PAUSED" | "RESUMED" | "CANCELLED" | "RETRIED" | "COMPLETED" | "ROLLED_BACK",
    details: string
  ): WorkflowHistoryRecord {
    const historyId = `hist-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const record: WorkflowHistoryRecord = {
      historyId,
      runId,
      workflowId,
      event,
      details,
      timestamp: new Date().toISOString()
    };

    workflowDb.history.unshift(record);
    return record;
  }

  public recordLog(
    runId: string,
    workflowId: string,
    level: "INFO" | "WARN" | "ERROR" | "DEBUG",
    message: string,
    stepId?: string
  ): WorkflowLogRecord {
    const logId = `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const log: WorkflowLogRecord = {
      logId,
      runId,
      workflowId,
      stepId,
      level,
      message,
      timestamp: new Date().toISOString()
    };

    workflowDb.logs.unshift(log);
    if (workflowDb.logs.length > 2000) {
      workflowDb.logs.pop();
    }
    return log;
  }

  public getHistoryByRunId(runId: string): WorkflowHistoryRecord[] {
    return workflowDb.history.filter(h => h.runId === runId);
  }

  public getLogsByRunId(runId: string): WorkflowLogRecord[] {
    return workflowDb.logs.filter(l => l.runId === runId);
  }
}

export const workflowHistoryLogger = WorkflowHistoryLogger.getInstance();
