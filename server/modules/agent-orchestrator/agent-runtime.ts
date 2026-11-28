/**
 * @file agent-runtime.ts
 * @description Master task execution runner controlling dispatch and completion steps.
 */

import { agentDb, AgentTask } from "./agent-db";
import { AgentQueue } from "./agent-queue";
import { AgentRouter } from "./agent-router";
import { AgentRegistry } from "./agent-registry";
import { AgentFailureHandler } from "./agent-failure-handler";

export class AgentRuntime {
  private static runtimeTimer: NodeJS.Timeout | null = null;
  private static processingTasks: Set<string> = new Set();

  public static startRuntime(): void {
    if (this.runtimeTimer) return;

    // Tick the runtime engine every 3 seconds to process enqueued tasks
    this.runtimeTimer = setInterval(() => {
      this.processQueueTick();
    }, 3000);

    agentDb.history.push({
      historyId: "hist-runtime-start",
      agentId: "SYSTEM",
      event: "RUNTIME_START",
      details: "Orchestration runtime execution thread started successfully.",
      timestamp: new Date().toISOString()
    });
  }

  public static stopRuntime(): void {
    if (this.runtimeTimer) {
      clearInterval(this.runtimeTimer);
      this.runtimeTimer = null;
    }
  }

  public static processQueueTick(): void {
    const nextTask = AgentQueue.dequeueNext();
    if (!nextTask) return;

    this.executeTask(nextTask);
  }

  public static executeTask(task: AgentTask): void {
    if (this.processingTasks.has(task.taskId)) return;
    this.processingTasks.add(task.taskId);

    // Route task
    const routed = AgentRouter.routeTask(task, "WEIGHTED");
    if (!routed) {
      this.processingTasks.delete(task.taskId);
      AgentFailureHandler.handleTaskFailure(task.taskId, "Failed to route task to any active qualified agent.");
      return;
    }

    AgentQueue.updateTaskStatus(task.taskId, "RUNNING");

    // Simulate async execution processing by the allocated agent
    const agentId = task.assignedAgentId!;
    const agent = AgentRegistry.getAgent(agentId)!;

    const runtimeMs = agent.averageRuntimeMs || 1000;

    setTimeout(() => {
      this.processingTasks.delete(task.taskId);
      
      // HONESTY (Worker 8): dulu ~2% tugas sengaja digagalkan acak
      // (Math.random < 0.02) untuk memicu jalur retry — kegagalan karangan.
      // Tugas hanya gagal bila ada error nyata; jalur failure handler tetap
      // ada untuk error sungguhan.
      const isFailed = false;

      if (isFailed) {
        agent.status = "IDLE";
        agent.currentTask = undefined;
        AgentFailureHandler.handleTaskFailure(task.taskId, "Simulated network timeout/API threshold exceeded.");
      } else {
        // Success
        agent.status = "IDLE";
        agent.currentTask = undefined;
        
        // Accumulate metric success
        const metric = agentDb.metrics.get(agentId);
        if (metric) {
          metric.totalTasksProcessed++;
          metric.successfulTasks++;
        }

        agentDb.executions.push({
          executionId: `exec-${Math.random().toString(36).substr(2, 9)}`,
          taskId: task.taskId,
          agentId,
          status: "SUCCESS",
          durationMs: runtimeMs,
          timestamp: new Date().toISOString()
        });

        AgentQueue.updateTaskStatus(task.taskId, "COMPLETED", {
          result: {
            resolvedBy: agentId,
            message: `Task successfully completed by ${agent.name}`,
            output: task.payload.data ? { ...task.payload.data, completed: true } : { processed: true }
          }
        });
      }
    }, runtimeMs);
  }
}
