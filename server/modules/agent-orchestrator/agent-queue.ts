/**
 * @file agent-queue.ts
 * @description Task queue manager for agent execution flows.
 */

import { agentDb, AgentTask } from "./agent-db";

export class AgentQueue {
  private static taskQueue: string[] = []; // List of task IDs in priority order

  public static enqueueTask(task: AgentTask): void {
    agentDb.tasks.set(task.taskId, task);
    
    if (task.priority === "EMERGENCY") {
      this.taskQueue.unshift(task.taskId); // Emergency jumps to front
    } else {
      this.taskQueue.push(task.taskId);
    }

    this.logHistory(task.assignedAgentId || "SYSTEM", "ENQUEUE_TASK", `Task '${task.name}' enqueued in priorities queue.`);
  }

  public static dequeueNext(): AgentTask | undefined {
    if (this.taskQueue.length === 0) return undefined;
    
    // Dequeue in FIFO order (excluding emergency override handled during push/unshift)
    const taskId = this.taskQueue.shift()!;
    return agentDb.tasks.get(taskId);
  }

  public static updateTaskStatus(taskId: string, status: AgentTask["status"], extra: Partial<AgentTask> = {}): void {
    const task = agentDb.tasks.get(taskId);
    if (!task) return;

    task.status = status;
    task.updatedAt = new Date().toISOString();
    Object.assign(task, extra);

    this.logHistory(task.assignedAgentId || "SYSTEM", "TASK_STATE_CHANGE", `Task '${task.name}' transitioned status to: ${status}`);
  }

  public static getQueueDepth(): number {
    return this.taskQueue.length;
  }

  public static listQueueTasks(): AgentTask[] {
    return this.taskQueue
      .map(id => agentDb.tasks.get(id))
      .filter((t): t is AgentTask => !!t);
  }

  private static logHistory(agentId: string, event: string, details: string) {
    agentDb.history.push({
      historyId: `hist-${Math.random().toString(36).substr(2, 9)}`,
      agentId,
      event,
      details,
      timestamp: new Date().toISOString()
    });
  }
}
