/**
 * @file agent-dispatcher.ts
 * @description Core Dispatcher component handling routing strategies across agents.
 */

import { Agent, AgentTask, agentDb } from "./agent-db";
import { AgentRegistry } from "./agent-registry";
import { AgentLoadBalancer } from "./agent-load-balancer";
import { AgentDiscovery } from "./agent-discovery";

export class AgentDispatcher {
  private static roundRobinIndexMap: Map<string, number> = new Map();

  public static dispatchSingle(taskId: string, targetAgentId: string): boolean {
    const task = agentDb.tasks.get(taskId);
    const agent = AgentRegistry.getAgent(targetAgentId);
    
    if (!task || !agent) return false;
    
    task.assignedAgentId = targetAgentId;
    task.status = "ASSIGNED";
    agent.status = "BUSY";
    agent.currentTask = task.name;

    this.logHistory(targetAgentId, "DISPATCH_SINGLE", `Task '${task.name}' directly dispatched to Agent: ${agent.name}`);
    return true;
  }

  public static dispatchBroadcast(taskId: string, capabilities: string[]): Agent[] {
    const task = agentDb.tasks.get(taskId);
    if (!task) return [];

    const matches = AgentRegistry.listAgents().filter(a => 
      capabilities.every(cap => a.capabilities.includes(cap))
    );

    matches.forEach(agent => {
      // Simulate messaging broadcast
      agentDb.messages.push({
        messageId: `msg-${Math.random().toString(36).substr(2, 9)}`,
        senderId: "SYSTEM",
        receiverId: agent.agentId,
        content: `Broadcast task: ${task.name}. Payload size: ${JSON.stringify(task.payload).length} chars.`,
        type: "TASK_DELEGATION",
        timestamp: new Date().toISOString()
      });
    });

    this.logHistory("SYSTEM", "DISPATCH_BROADCAST", `Task '${task.name}' broadcasted to ${matches.length} matching agents.`);
    return matches;
  }

  public static dispatchRoundRobin(taskId: string, capabilities: string[]): Agent | undefined {
    const task = agentDb.tasks.get(taskId);
    if (!task) return undefined;

    const key = capabilities.sort().join(",");
    const matches = AgentRegistry.listAgents().filter(a => 
      capabilities.every(cap => a.capabilities.includes(cap)) && a.status !== "PAUSED"
    );

    if (matches.length === 0) return undefined;

    let idx = this.roundRobinIndexMap.get(key) || 0;
    if (idx >= matches.length) idx = 0;

    const target = matches[idx];
    this.roundRobinIndexMap.set(key, idx + 1);

    this.dispatchSingle(taskId, target.agentId);
    return target;
  }

  public static dispatchLeastLoaded(taskId: string, capabilities: string[]): Agent | undefined {
    const matches = AgentRegistry.listAgents().filter(a => 
      capabilities.every(cap => a.capabilities.includes(cap)) && a.status !== "PAUSED"
    );

    const target = AgentDiscovery.getLeastLoaded(matches);
    if (target) {
      this.dispatchSingle(taskId, target.agentId);
    }
    return target;
  }

  public static dispatchWeighted(taskId: string, capabilities: string[]): Agent | undefined {
    const matches = AgentRegistry.listAgents().filter(a => 
      capabilities.every(cap => a.capabilities.includes(cap)) && a.status !== "PAUSED"
    );

    const target = AgentLoadBalancer.selectBestAgent(matches);
    if (target) {
      this.dispatchSingle(taskId, target.agentId);
    }
    return target;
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
