/**
 * @file execution-dispatcher.ts
 * @description Coordinates job dispatching, binds workflows and selects capable synthetic agent handles.
 */

import { execDb, ExecutionSession, ExecutionEvent } from "./execution-db";
import { ExecutionBalancer } from "./execution-balancer";
import { ExecutionPriority } from "./execution-priority";

export class ExecutionDispatcher {
  /**
   * Dispatches a specific session to the allocated agent handler
   */
  public static dispatchSession(sessId: string): boolean {
    const sess = execDb.sessions.get(sessId);
    if (!sess) return false;

    sess.state = "ALLOCATING";
    sess.updatedAt = new Date().toISOString();
    this.logEvent(sessId, "ALLOCATING", `Commencing allocation scan for dispatch strategy: ${sess.dispatchStrategy}`);

    // Select agent dynamically using Load Balancer
    const targetAgent = ExecutionBalancer.selectOptimalAgent(sess.dispatchStrategy);
    sess.assignedAgentId = targetAgent;

    // Transition state
    sess.state = "DISPATCHING";
    sess.updatedAt = new Date().toISOString();
    this.logEvent(sessId, "DISPATCHING", `Successfully matched capabilities. Dispatching payload directly to agent: ${targetAgent}`);

    // Transition to RUNNING
    sess.state = "RUNNING";
    sess.updatedAt = new Date().toISOString();
    this.logEvent(sessId, "RUNNING", "Synthetic Agent initiated execution workflow. Main process thread active.");

    execDb.sessions.set(sessId, sess);
    return true;
  }

  /**
   * Enqueues an execution item into the priority pipeline
   */
  public static enqueueSession(goalId: string, planId: string, workflowId: string, strategyName: string): ExecutionSession {
    const id = `exec-sess-${Date.now()}`;
    const baseEval = ExecutionPriority.preEvaluateSession({ goalId, workflowId });

    const sess: ExecutionSession = {
      id,
      goalId,
      planId,
      workflowId,
      assignedAgentId: "unassigned",
      state: "NEW",
      dispatchStrategy: strategyName as any,
      estimatedRuntimeMs: baseEval.estimatedRuntimeMs,
      elapsedRuntimeMs: 0,
      estimatedCostUsd: baseEval.estimatedCostUsd,
      estimatedConfidencePercent: baseEval.confidence,
      eta: baseEval.eta,
      cpuCostPercent: 0,
      memoryCostMb: 0,
      aiTokenCost: 0,
      retryCount: 0,
      recoveryCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    execDb.sessions.set(id, sess);
    this.logEvent(id, "NEW", `Initialized execution blueprint for Plan ID: ${planId}`);

    // Push into queue
    sess.state = "QUEUED";
    sess.updatedAt = new Date().toISOString();
    execDb.queue.push(id);
    this.logEvent(id, "QUEUED", `Enqueued session into the priority operational buffer.`);

    execDb.sessions.set(id, sess);
    return sess;
  }

  private static logEvent(sessId: string, state: any, message: string) {
    const evt: ExecutionEvent = {
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sessionId: sessId,
      timestamp: new Date().toISOString(),
      state,
      message,
    };
    execDb.events.push(evt);
  }
}
