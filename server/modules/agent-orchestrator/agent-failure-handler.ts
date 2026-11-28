/**
 * @file agent-failure-handler.ts
 * @description Automated failure handling, retry loops, escalations, and circuit breaker gates.
 */

import { agentDb, AgentTask } from "./agent-db";
import { AgentQueue } from "./agent-queue";
import { AgentRegistry } from "./agent-registry";

export class AgentFailureHandler {
  private static retryCounter: Map<string, number> = new Map();
  private static circuitBreakerStatus: Map<string, "CLOSED" | "OPEN" | "HALF_OPEN"> = new Map();

  public static handleTaskFailure(taskId: string, error: string): void {
    const task = agentDb.tasks.get(taskId);
    if (!task) return;

    const currentRetries = this.retryCounter.get(taskId) || 0;
    const maxRetries = 3;

    if (currentRetries < maxRetries) {
      this.retryCounter.set(taskId, currentRetries + 1);
      
      this.logHistory(task.assignedAgentId || "SYSTEM", "RETRY_TRIGGER", 
        `Retrying task '${task.name}' (${currentRetries + 1}/${maxRetries}) due to error: ${error}`
      );

      // Re-enqueue task
      AgentQueue.updateTaskStatus(taskId, "PENDING", { error });
      AgentQueue.enqueueTask(task);
    } else {
      // Exceeded limits. Escalate or fail completely.
      this.escalateFailure(taskId, error);
    }
  }

  public static escalateFailure(taskId: string, error: string): void {
    const task = agentDb.tasks.get(taskId);
    if (!task) return;

    AgentQueue.updateTaskStatus(taskId, "FAILED", { error });
    
    // Trip the circuit breaker for the failing agent
    if (task.assignedAgentId) {
      const agent = AgentRegistry.getAgent(task.assignedAgentId);
      if (agent) {
        agent.health = "DEGRADED";
        agent.status = "FAILED";
        this.circuitBreakerStatus.set(task.assignedAgentId, "OPEN");

        this.logHistory(task.assignedAgentId, "ESC_CIRCUIT_TRIP", 
          `Escalated failure of Task '${task.name}'. Tripped circuit-breaker to OPEN for Agent: ${agent.name}`
        );
      }
    }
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
