/**
 * @file task-manager.ts
 * @description EAOS v2 Agent Task Manager.
 * Orchestrates multi-agent task lifecycles including dependency resolving, timeouts, retries, and DLQs.
 *
 * @architecture Enterprise Autonomous Multi-Agent Platform
 * @cohesion High - Exclusively focuses on task life state transitions, timers, and DLQ handovers.
 * @coupling Low - Communicates via standard events and the existing AgentDatabase.
 */

import { agentDb, AgentTask } from '../../../modules/agent-orchestrator/agent-db';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface EnterpriseAgentTask extends AgentTask {
  dependencies?: string[];
  timeoutMs?: number;
  retryCount?: number;
  maxRetries?: number;
  isArchived?: boolean;
}

export class AgentTaskManager {
  private static instance: AgentTaskManager;
  private db: typeof agentDb;
  private dispatcher: EventDispatcher;
  private timeouts: Map<string, NodeJS.Timeout> = new Map();

  constructor(
    db: typeof agentDb = agentDb,
    dispatcher: EventDispatcher = EventDispatcher.getInstance()
  ) {
    this.db = db;
    this.dispatcher = dispatcher;
  }

  public static getInstance(): AgentTaskManager {
    if (!AgentTaskManager.instance) {
      AgentTaskManager.instance = new AgentTaskManager();
    }
    return AgentTaskManager.instance;
  }

  /**
   * Registers a new Task with custom priorities, dependencies, and limits
   */
  public async createTask(params: {
    taskId?: string;
    name: string;
    description: string;
    priority?: AgentTask['priority'];
    payload?: Record<string, any>;
    dependencies?: string[];
    timeoutMs?: number;
    maxRetries?: number;
  }): Promise<EnterpriseAgentTask> {
    const taskId = params.taskId || `task_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const now = new Date().toISOString();

    const task: EnterpriseAgentTask = {
      taskId,
      name: params.name,
      description: params.description,
      status: 'PENDING',
      priority: params.priority || 'MEDIUM',
      payload: params.payload || {},
      dependencies: params.dependencies || [],
      timeoutMs: params.timeoutMs,
      retryCount: 0,
      maxRetries: params.maxRetries || 3,
      isArchived: false,
      createdAt: now,
      updatedAt: now
    };

    this.db.tasks.set(taskId, task);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.task.created',
      source: 'task-manager',
      payload: { taskId, name: task.name }
    }));

    if (task.timeoutMs) {
      this.setupTaskTimeout(task);
    }

    return task;
  }

  /**
   * Assigns a pending task to an agent while validating prerequisite dependencies
   */
  public async assignTask(taskId: string, agentId: string): Promise<boolean> {
    const task = this.db.tasks.get(taskId) as EnterpriseAgentTask;
    if (!task || task.status !== 'PENDING') return false;

    // Check all dependency states
    if (task.dependencies && task.dependencies.length > 0) {
      for (const depId of task.dependencies) {
        const depTask = this.db.tasks.get(depId);
        if (!depTask || depTask.status !== 'COMPLETED') {
          await this.dispatcher.publish(createEnterpriseEvent({
            type: 'agent.task.blocked_by_dependency',
            source: 'task-manager',
            priority: 'high',
            payload: { taskId, blockedBy: depId }
          }));
          return false;
        }
      }
    }

    task.assignedAgentId = agentId;
    task.status = 'ASSIGNED';
    task.updatedAt = new Date().toISOString();

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.task.assigned',
      source: 'task-manager',
      payload: { taskId, agentId }
    }));

    return true;
  }

  /**
   * Moves task state to active execution
   */
  public async startTask(taskId: string): Promise<boolean> {
    const task = this.db.tasks.get(taskId);
    if (!task || task.status !== 'ASSIGNED') return false;

    task.status = 'RUNNING';
    task.updatedAt = new Date().toISOString();

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.task.running',
      source: 'task-manager',
      payload: { taskId }
    }));

    return true;
  }

  /**
   * Concludes a task successfully with the returned results
   */
  public async completeTask(taskId: string, result: Record<string, any>): Promise<boolean> {
    const task = this.db.tasks.get(taskId);
    if (!task) return false;

    this.clearTaskTimeout(taskId);

    task.status = 'COMPLETED';
    task.result = result;
    task.updatedAt = new Date().toISOString();

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.task.completed',
      source: 'task-manager',
      payload: { taskId, result }
    }));

    return true;
  }

  /**
   * Registers a task failure, triggering auto-retries or moving it to DLQ
   */
  public async failTask(taskId: string, error: string): Promise<boolean> {
    const task = this.db.tasks.get(taskId) as EnterpriseAgentTask;
    if (!task) return false;

    this.clearTaskTimeout(taskId);

    const maxRetries = task.maxRetries || 0;
    const retryCount = task.retryCount || 0;

    if (retryCount < maxRetries) {
      task.retryCount = retryCount + 1;
      task.status = 'PENDING';
      task.updatedAt = new Date().toISOString();

      await this.dispatcher.publish(createEnterpriseEvent({
        type: 'agent.task.retrying',
        source: 'task-manager',
        priority: 'high',
        payload: { taskId, retryCount: task.retryCount, maxRetries, error }
      }));
      return true;
    }

    task.status = 'FAILED';
    task.error = error;
    task.updatedAt = new Date().toISOString();

    // Dead Letter Queue Integration
    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.task.failed_dlq',
      source: 'task-manager',
      priority: 'critical',
      payload: { taskId, error, originalPayload: task.payload }
    }));

    return true;
  }

  /**
   * Cancels task execution
   */
  public async cancelTask(taskId: string): Promise<boolean> {
    const task = this.db.tasks.get(taskId);
    if (!task) return false;

    this.clearTaskTimeout(taskId);

    task.status = 'CANCELLED';
    task.updatedAt = new Date().toISOString();

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.task.cancelled',
      source: 'task-manager',
      payload: { taskId }
    }));

    return true;
  }

  /**
   * Archives a completed or failed task
   */
  public async archiveTask(taskId: string): Promise<boolean> {
    const task = this.db.tasks.get(taskId) as EnterpriseAgentTask;
    if (!task) return false;

    task.isArchived = true;
    task.updatedAt = new Date().toISOString();

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.task.archived',
      source: 'task-manager',
      payload: { taskId }
    }));

    return true;
  }

  private setupTaskTimeout(task: EnterpriseAgentTask): void {
    if (!task.timeoutMs) return;
    this.clearTaskTimeout(task.taskId);

    const timer = setTimeout(async () => {
      await this.failTask(task.taskId, `Timeout exceeded after ${task.timeoutMs}ms`);
    }, task.timeoutMs);

    this.timeouts.set(task.taskId, timer);
  }

  private clearTaskTimeout(taskId: string): void {
    const timer = this.timeouts.get(taskId);
    if (timer) {
      clearTimeout(timer);
      this.timeouts.delete(taskId);
    }
  }
}
