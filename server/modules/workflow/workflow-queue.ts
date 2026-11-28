/**
 * @file workflow-queue.ts
 * @description Priority Execution Queue and Dispatcher for Long-Running Workflows.
 */

import { workflowDb, WorkflowRun } from "./workflow-db";

export interface QueueJob {
  jobId: string;
  runId: string;
  workflowId: string;
  priority: "HIGH" | "MEDIUM" | "LOW" | "EMERGENCY";
  enqueuedAt: string;
  attempts: number;
}

export class WorkflowQueue {
  private static instance: WorkflowQueue;
  private queue: QueueJob[] = [];

  private constructor() {}

  public static getInstance(): WorkflowQueue {
    if (!WorkflowQueue.instance) {
      WorkflowQueue.instance = new WorkflowQueue();
    }
    return WorkflowQueue.instance;
  }

  public enqueue(runId: string, workflowId: string, priority: "HIGH" | "MEDIUM" | "LOW" | "EMERGENCY" = "MEDIUM"): QueueJob {
    const job: QueueJob = {
      jobId: `job-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      runId,
      workflowId,
      priority,
      enqueuedAt: new Date().toISOString(),
      attempts: 0
    };

    if (priority === "EMERGENCY") {
      this.queue.unshift(job);
    } else {
      this.queue.push(job);
    }

    return job;
  }

  public dequeue(): QueueJob | null {
    if (this.queue.length === 0) return null;
    return this.queue.shift() || null;
  }

  public getQueueDepth(): number {
    return this.queue.length;
  }

  public getQueueList(): QueueJob[] {
    return [...this.queue];
  }
}

export const workflowQueue = WorkflowQueue.getInstance();
