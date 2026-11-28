/**
 * @file agent-discovery.ts
 * @description Matchmakers for agent discovery across roles and workloads.
 */

import { AgentRegistry } from "./agent-registry";
import { Agent } from "./agent-db";

export class AgentDiscovery {
  public static discoverAvailable(capabilities: string[]): Agent[] {
    const agents = AgentRegistry.listAgents();
    return agents.filter(a => 
      a.status === "IDLE" && 
      a.health === "HEALTHY" &&
      capabilities.every(cap => a.capabilities.includes(cap))
    );
  }

  public static discoverByRole(roleKeyword: string): Agent[] {
    const agents = AgentRegistry.listAgents();
    const keyword = roleKeyword.toLowerCase();
    return agents.filter(a => 
      a.name.toLowerCase().includes(keyword) || 
      a.role.toLowerCase().includes(keyword)
    );
  }

  public static getLeastLoaded(agents: Agent[]): Agent | undefined {
    if (agents.length === 0) return undefined;
    return agents.reduce((prev, curr) => (prev.load < curr.load ? prev : curr));
  }
}
