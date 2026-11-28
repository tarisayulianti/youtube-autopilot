import { getDB, saveDB } from '../../db.js';
import { ExecutionEngineDB, ExecutionAction, ExecutionRun, ExecutionApprovalDecision, ExecutionMetrics } from './execution-types.js';

export function getExecutionDB(): ExecutionEngineDB {
  const db = getDB() as any;
  if (!db.execution_actions) {
    db.execution_actions = [];
  }
  if (!db.execution_queue) {
    db.execution_queue = [];
  }
  if (!db.execution_runs) {
    db.execution_runs = [];
  }
  if (!db.execution_approvals) {
    db.execution_approvals = [];
  }
  if (!db.execution_metrics) {
    db.execution_metrics = null;
  }
  return {
    execution_actions: db.execution_actions,
    execution_queue: db.execution_queue,
    execution_runs: db.execution_runs,
    execution_metrics: db.execution_metrics,
    execution_approvals: db.execution_approvals
  };
}

export function saveExecutionDB(data: Partial<ExecutionEngineDB>): void {
  const db = getDB() as any;
  if (data.execution_actions !== undefined) db.execution_actions = data.execution_actions;
  if (data.execution_queue !== undefined) db.execution_queue = data.execution_queue;
  if (data.execution_runs !== undefined) db.execution_runs = data.execution_runs;
  if (data.execution_approvals !== undefined) db.execution_approvals = data.execution_approvals;
  if (data.execution_metrics !== undefined) db.execution_metrics = data.execution_metrics;
  saveDB(db);
}
