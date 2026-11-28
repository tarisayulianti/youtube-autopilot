/**
 * @file agent-supervisor.ts
 * @description Supervisor process for checking heartbeats and auto-restarting crashed agents.
 */

import { agentDb } from "./agent-db";
import { AgentRegistry } from "./agent-registry";

export class AgentSupervisor {
  private static supervisorTimer: NodeJS.Timeout | null = null;

  public static startSupervising(): void {
    if (this.supervisorTimer) return;

    // Run active status sweeps every 5 seconds
    this.supervisorTimer = setInterval(() => {
      this.runSupervisionCycle();
    }, 5000);

    agentDb.history.push({
      historyId: `hist-supervisor`,
      agentId: "SYSTEM",
      event: "SUPERVISOR_START",
      details: "Supervisor process started. Conducting periodic health sweeps.",
      timestamp: new Date().toISOString()
    });
  }

  public static stopSupervising(): void {
    if (this.supervisorTimer) {
      clearInterval(this.supervisorTimer);
      this.supervisorTimer = null;
    }
  }

  public static runSupervisionCycle(): void {
    const agents = AgentRegistry.listAgents();
    
    agents.forEach(agent => {
      // Simulate micro load-ticks
      if (agent.status !== "PAUSED" && agent.status !== "FAILED") {
        agent.load = Math.max(5, Math.min(95, Math.floor(agent.load + (Math.random() * 8 - 4))));
      }

      // Check for hypothetical simulated failures
      if (agent.health === "CRITICAL" && agent.status !== "FAILED" && agent.status !== "RECOVERING") {
        agent.status = "FAILED";
        agentDb.history.push({
          historyId: `hist-fail-${Math.random().toString(36).substr(2, 9)}`,
          agentId: agent.agentId,
          event: "CRASH_DETECTED",
          details: `Agent '${agent.name}' entered FAILED state. Triggering supervisor recovery...`,
          timestamp: new Date().toISOString()
        });

        this.triggerAutoRecovery(agent.agentId);
      }
    });
  }

  private static triggerAutoRecovery(agentId: string): void {
    AgentRegistry.restartAgent(agentId);
  }
}
