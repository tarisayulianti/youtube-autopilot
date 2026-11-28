/**
 * @file agent-router.ts
 * @description Routes and matches tasks dynamically to available execution handlers.
 */

import { Agent, AgentTask } from "./agent-db";
import { AgentRegistry } from "./agent-registry";
import { AgentDispatcher } from "./agent-dispatcher";

export class AgentRouter {
  public static routeTask(task: AgentTask, strategy: "WEIGHTED" | "LEAST_LOADED" | "ROUND_ROBIN" | "BROADCAST"): boolean {
    const requiredCaps = task.payload.requiredCapabilities || [];
    
    if (requiredCaps.length === 0) {
      // Direct defaults matching standard type
      return this.fallbackRoute(task);
    }

    let allocatedAgent: Agent | undefined;

    switch (strategy) {
      case "LEAST_LOADED":
        allocatedAgent = AgentDispatcher.dispatchLeastLoaded(task.taskId, requiredCaps);
        break;
      case "ROUND_ROBIN":
        allocatedAgent = AgentDispatcher.dispatchRoundRobin(task.taskId, requiredCaps);
        break;
      case "BROADCAST":
        const broad = AgentDispatcher.dispatchBroadcast(task.taskId, requiredCaps);
        return broad.length > 0;
      case "WEIGHTED":
      default:
        allocatedAgent = AgentDispatcher.dispatchWeighted(task.taskId, requiredCaps);
        break;
    }

    return allocatedAgent !== undefined;
  }

  private static fallbackRoute(task: AgentTask): boolean {
    // Route based on task keywords
    const keyword = task.name.toLowerCase();
    let targetAgentId = "agent-executive"; // Fallback coordinator

    if (keyword.includes("render") || keyword.includes("video")) {
      targetAgentId = "agent-render";
    } else if (keyword.includes("voice") || keyword.includes("audio")) {
      targetAgentId = "agent-voice";
    } else if (keyword.includes("publish") || keyword.includes("upload")) {
      targetAgentId = "agent-publisher";
    } else if (keyword.includes("thumbnail") || keyword.includes("image")) {
      targetAgentId = "agent-thumbnail";
    } else if (keyword.includes("seo") || keyword.includes("keyword")) {
      targetAgentId = "agent-seo";
    }

    return AgentDispatcher.dispatchSingle(task.taskId, targetAgentId);
  }
}
