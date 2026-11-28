/**
 * @file agent-registry.ts
 * @description Dynamic Agent Registry management interface.
 */

import { agentDb, Agent } from "./agent-db";
import { AgentStateStore } from "../../core/eaos/agent-state";

export class AgentRegistry {
  public static registerAgent(agent: Agent): void {
    agentDb.agents.set(agent.agentId, agent);
    this.logHistory(agent.agentId, "REGISTER", `Agent '${agent.name}' successfully registered with role: ${agent.role}`);
  }

  public static removeAgent(agentId: string): boolean {
    if (!agentDb.agents.has(agentId)) return false;
    const agent = agentDb.agents.get(agentId)!;
    agentDb.agents.delete(agentId);
    this.logHistory(agentId, "DEREGISTER", `Agent '${agent.name}' removed from active registry.`);
    return true;
  }

  public static pauseAgent(agentId: string): boolean {
    const agent = agentDb.agents.get(agentId);
    if (!agent) return false;
    agent.status = "PAUSED";
    this.logHistory(agentId, "PAUSE", `Agent '${agent.name}' execution paused.`);
    return true;
  }

  public static resumeAgent(agentId: string): boolean {
    const agent = agentDb.agents.get(agentId);
    if (!agent) return false;
    agent.status = "IDLE";
    this.logHistory(agentId, "RESUME", `Agent '${agent.name}' resumed and set to IDLE.`);
    return true;
  }

  public static restartAgent(agentId: string): boolean {
    const agent = agentDb.agents.get(agentId);
    if (!agent) return false;
    agent.status = "RECOVERING";
    agent.load = 0;
    this.logHistory(agentId, "RESTART", `Initiated soft-restart cycle for agent: '${agent.name}'`);
    
    setTimeout(() => {
      const liveAgent = agentDb.agents.get(agentId);
      if (liveAgent) {
        liveAgent.status = "IDLE";
        liveAgent.health = "HEALTHY";
        this.logHistory(agentId, "ONLINE", `Agent '${liveAgent.name}' successfully restarted and is ONLINE.`);
        AgentStateStore.getInstance().save(agentDb).catch(err => console.error('[AgentRegistry] Timeout save failed:', err));
      }
    }, 1000);

    return true;
  }

  public static updateAgent(agentId: string, updates: Partial<Agent>): boolean {
    const agent = agentDb.agents.get(agentId);
    if (!agent) return false;
    Object.assign(agent, updates);
    this.logHistory(agentId, "UPDATE", `Metadata properties updated for agent '${agent.name}'`);
    return true;
  }

  public static getAgent(agentId: string): Agent | undefined {
    return agentDb.agents.get(agentId);
  }

  public static listAgents(): Agent[] {
    return Array.from(agentDb.agents.values());
  }

  public static findByCapability(capability: string): Agent[] {
    return this.listAgents().filter(a => a.capabilities.includes(capability) && a.status !== "PAUSED");
  }

  public static triggerHeartbeat(agentId: string): boolean {
    const agent = agentDb.agents.get(agentId);
    if (!agent) return false;
    
    // HONESTY (Worker 8): load dulu digoyang acak tiap heartbeat
    // (Math.random * 10 - 5) tanpa pengukuran nyata. Load dibiarkan apa
    // adanya sampai ada pengukuran beban nyata.
    if (agent.status !== "PAUSED" && agent.status !== "FAILED") {
      AgentStateStore.getInstance().save(agentDb).catch(err => console.error('[AgentRegistry] Heartbeat save failed:', err));
    }
    return true;
  }

  private static logHistory(agentId: string, event: string, details: string) {
    agentDb.history.push({
      historyId: `hist-${Math.random().toString(36).substr(2, 9)}`,
      agentId,
      event,
      details,
      timestamp: new Date().toISOString()
    });
    AgentStateStore.getInstance().save(agentDb).catch(err => console.error('[AgentRegistry] History log save failed:', err));
  }
}
