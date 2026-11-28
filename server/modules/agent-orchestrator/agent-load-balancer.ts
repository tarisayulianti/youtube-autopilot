/**
 * @file agent-load-balancer.ts
 * @description Load balancing allocator for distributing task assignments across agents.
 */

import { Agent } from "./agent-db";

export class AgentLoadBalancer {
  public static selectBestAgent(agents: Agent[]): Agent | undefined {
    if (agents.length === 0) return undefined;

    // Filter out degraded or critical agents first
    const healthy = agents.filter(a => a.health === "HEALTHY" && a.status === "IDLE");
    const candidates = healthy.length > 0 ? healthy : agents;

    // Score candidates: lower load, higher reliability and successRate gets preferred
    return candidates.reduce((best, current) => {
      const bestScore = this.calculateAgentCapacityScore(best);
      const currScore = this.calculateAgentCapacityScore(current);
      return currScore > bestScore ? current : best;
    });
  }

  private static calculateAgentCapacityScore(agent: Agent): number {
    // Capacity score: higher is better. Base score from success rate / reliability, penalized by active load.
    const baseScore = (agent.successRate + agent.reliability) / 2;
    const loadPenalty = agent.load * 0.8;
    return baseScore - loadPenalty;
  }
}
