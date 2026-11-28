/**
 * @file agent-monitor.ts
 * @description Realtime metrics monitoring and log trace aggregator.
 */

import { agentDb, AgentHealthStatus } from "./agent-db";
import { AgentRegistry } from "./agent-registry";
import { AgentHealth } from "./agent-health";
import { AgentQueue } from "./agent-queue";

export interface OrchestratorMonitorPayload {
  health: AgentHealthStatus;
  agents: any[];
  queueDepth: number;
  pendingConsensusCount: number;
  negotiationCount: number;
  recentHistory: any[];
  metrics: any[];
}

export class AgentMonitor {
  public static gatherTelemetry(): OrchestratorMonitorPayload {
    const health = AgentHealth.calculateHealth();
    const agents = AgentRegistry.listAgents();
    const queueDepth = AgentQueue.getQueueDepth();
    
    const pendingConsensusCount = Array.from(agentDb.consensus.values())
      .filter(c => c.status === "PENDING").length;

    const negotiationCount = agentDb.negotiations.size;

    // Last 15 events
    const recentHistory = [...agentDb.history]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 15);

    const metrics = Array.from(agentDb.metrics.values());

    return {
      health,
      agents,
      queueDepth,
      pendingConsensusCount,
      negotiationCount,
      recentHistory,
      metrics
    };
  }
}
