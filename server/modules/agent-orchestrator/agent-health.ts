/**
 * @file agent-health.ts
 * @description Health status calculation metrics across the AI Agent Grid.
 */

import { agentDb, AgentHealthStatus } from "./agent-db";
import { AgentRegistry } from "./agent-registry";

export class AgentHealth {
  public static calculateHealth(): AgentHealthStatus {
    const agents = AgentRegistry.listAgents();
    const count = agents.length;

    let active = 0;
    let idle = 0;
    let busy = 0;
    let failed = 0;

    agents.forEach(a => {
      if (a.status === "IDLE") idle++;
      else if (a.status === "BUSY") busy++;
      else if (a.status === "FAILED") failed++;
      
      if (a.status !== "PAUSED" && a.status !== "FAILED") active++;
    });

    // Compute simple health score penalized by failing agents
    const failingPenalty = failed * 10;
    const degradedPenalty = agents.filter(a => a.health === "DEGRADED").length * 5;
    const overallScore = Math.max(0, 100 - failingPenalty - degradedPenalty);

    return {
      overallScore,
      activeAgentsCount: active,
      idleAgentsCount: idle,
      busyAgentsCount: busy,
      failedAgentsCount: failed,
      timestamp: new Date().toISOString()
    };
  }
}
