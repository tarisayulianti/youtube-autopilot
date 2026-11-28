/**
 * @file execution-balancer.ts
 * @description Balances workloads, optimizes allocation configurations across available synthetic system agents.
 */

import { execDb, DispatchStrategy } from "./execution-db";

export class ExecutionBalancer {
  private static availableAgents = [
    "agent-video-composer",
    "agent-creative-director",
    "agent-shorts-designer",
    "agent-seo-architect",
    "agent-strategy-coordinator",
  ];

  /**
   * Recommends the optimal agent based on load balancer strategy
   */
  public static selectOptimalAgent(strategy: DispatchStrategy): string {
    if (strategy === "CEO Override" || strategy === "Emergency Override") {
      return "agent-strategy-coordinator"; // Dedicated high priority handler
    }

    // Least loaded strategy: calculate how many active running sessions are assigned to each agent
    const loadMap: Record<string, number> = {};
    this.availableAgents.forEach((ag) => {
      loadMap[ag] = 0;
    });

    Array.from(execDb.sessions.values()).forEach((sess) => {
      if (sess.state === "RUNNING" && loadMap[sess.assignedAgentId] !== undefined) {
        loadMap[sess.assignedAgentId]++;
      }
    });

    // Sort to find the agent with the minimum load
    const sortedAgents = [...this.availableAgents].sort((a, b) => loadMap[a] - loadMap[b]);
    return sortedAgents[0];
  }

  /**
   * Calculates CPU and Memory usage targets dynamically
   */
  public static balanceSystemLoad(): { cpu: number; memory: number } {
    const runningJobsCount = Array.from(execDb.sessions.values()).filter((s) => s.state === "RUNNING").length;
    
    // Balanced distribution
    const baseCpu = 5.0;
    const baseMemory = 80.0;
    
    return {
      cpu: Number((baseCpu + runningJobsCount * 4.5).toFixed(1)),
      memory: Math.round(baseMemory + runningJobsCount * 25.0),
    };
  }
}
