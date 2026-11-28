/**
 * @file performance-manager.ts
 * @description EAOS v2 Agent Performance Manager.
 * Tracks execution metrics, latency, and computes reinforcement learning feedback loops.
 *
 * @architecture Enterprise Autonomous Multi-Agent Platform
 * @cohesion High - Strictly focuses on calculating performance stats and reinforcement learning rewards.
 * @coupling Low - Communicates via standard events and maps directly onto the existing AgentDatabase.
 */

import { agentDb, AgentMetricsRecord } from '../../../modules/agent-orchestrator/agent-db';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface EnterprisePerformanceRecord extends AgentMetricsRecord {
  failureRate: number;
  averageQueueTimeMs: number;
  resourceUsageCpu: number;
  resourceUsageMemory: number;
  decisionAccuracy: number;
  confidenceScore: number;
  rewardScore: number;
}

export class AgentPerformanceManager {
  private static instance: AgentPerformanceManager;
  private db: typeof agentDb;
  private dispatcher: EventDispatcher;
  private perfRecords: Map<string, EnterprisePerformanceRecord> = new Map();

  constructor(
    db: typeof agentDb = agentDb,
    dispatcher: EventDispatcher = EventDispatcher.getInstance()
  ) {
    this.db = db;
    this.dispatcher = dispatcher;
    this.initializePerformanceRecords();
  }

  public static getInstance(): AgentPerformanceManager {
    if (!AgentPerformanceManager.instance) {
      AgentPerformanceManager.instance = new AgentPerformanceManager();
    }
    return AgentPerformanceManager.instance;
  }

  private initializePerformanceRecords(): void {
    const existingMetrics = Array.from(this.db.metrics.values());
    for (const m of existingMetrics) {
      const successRate = m.totalTasksProcessed > 0 ? (m.successfulTasks / m.totalTasksProcessed) * 100 : 100;
      this.perfRecords.set(m.agentId, {
        ...m,
        failureRate: 100 - successRate,
        averageQueueTimeMs: 150,
        resourceUsageCpu: 5,
        resourceUsageMemory: 1024 * 1024 * 16,
        decisionAccuracy: 98,
        confidenceScore: 95,
        rewardScore: 1.0
      });
    }
  }

  /**
   * Retrieves full performance analysis metrics of an agent
   */
  public async getPerformance(agentId: string): Promise<EnterprisePerformanceRecord | null> {
    if (!this.perfRecords.has(agentId)) {
      const baseMetrics = this.db.metrics.get(agentId);
      if (baseMetrics) {
        const successRate = baseMetrics.totalTasksProcessed > 0 ? (baseMetrics.successfulTasks / baseMetrics.totalTasksProcessed) * 100 : 100;
        this.perfRecords.set(agentId, {
          ...baseMetrics,
          failureRate: 100 - successRate,
          averageQueueTimeMs: 0,
          resourceUsageCpu: 0,
          resourceUsageMemory: 0,
          decisionAccuracy: 100,
          confidenceScore: 100,
          rewardScore: 1.0
        });
      } else {
        return null;
      }
    }
    return { ...this.perfRecords.get(agentId)! };
  }

  /**
   * Records a task execution outcome, re-calculating performance coefficients and reward functions
   */
  public async recordTaskOutcome(params: {
    agentId: string;
    success: boolean;
    runtimeMs: number;
    queueTimeMs: number;
    cpuUsed?: number;
    memoryUsed?: number;
    decisionCorrect?: boolean;
    confidence?: number;
  }): Promise<EnterprisePerformanceRecord | null> {
    let rec = this.perfRecords.get(params.agentId);
    if (!rec) {
      await this.getPerformance(params.agentId);
      rec = this.perfRecords.get(params.agentId);
    }
    if (!rec) return null;

    // Update base counter statistics
    rec.totalTasksProcessed += 1;
    if (params.success) {
      rec.successfulTasks += 1;
    } else {
      rec.failedTasks += 1;
    }

    // Moving average for execution runtime
    rec.averageRuntimeMs = Math.round(
      (rec.averageRuntimeMs * (rec.totalTasksProcessed - 1) + params.runtimeMs) / rec.totalTasksProcessed
    );

    const successRate = (rec.successfulTasks / rec.totalTasksProcessed) * 100;
    rec.failureRate = 100 - successRate;

    // Moving average for latency queue time
    rec.averageQueueTimeMs = Math.round(
      (rec.averageQueueTimeMs * (rec.totalTasksProcessed - 1) + params.queueTimeMs) / rec.totalTasksProcessed
    );

    // Compute Resource Usage moving parameters
    if (params.cpuUsed !== undefined) {
      rec.resourceUsageCpu = parseFloat(((rec.resourceUsageCpu * 4 + params.cpuUsed) / 5).toFixed(2));
    }
    if (params.memoryUsed !== undefined) {
      rec.resourceUsageMemory = Math.round((rec.resourceUsageMemory * 4 + params.memoryUsed) / 5);
    }

    // Update cognitive accuracy coefficients
    if (params.decisionCorrect !== undefined) {
      const prevAccuracy = rec.decisionAccuracy;
      const accurateCount = (prevAccuracy / 100) * (rec.totalTasksProcessed - 1) + (params.decisionCorrect ? 1 : 0);
      rec.decisionAccuracy = parseFloat(((accurateCount / rec.totalTasksProcessed) * 100).toFixed(2));
    }

    if (params.confidence !== undefined) {
      rec.confidenceScore = parseFloat(
        ((rec.confidenceScore * (rec.totalTasksProcessed - 1) + params.confidence) / rec.totalTasksProcessed).toFixed(2)
      );
    }

    // Reinforcement Learning reward formula: 
    // reward = (success_rate * 0.5) + (decision_accuracy * 0.3) + (latency_efficiency * 0.2)
    const runtimeFactor = rec.averageRuntimeMs > 0 ? Math.min(1.0, 1000 / rec.averageRuntimeMs) : 1.0;
    rec.rewardScore = parseFloat(
      (
        (successRate / 100) * 0.5 +
        (rec.decisionAccuracy / 100) * 0.3 +
        runtimeFactor * 0.2
      ).toFixed(3)
    );

    // Sync metrics inside original memory DB
    const baseMetric = this.db.metrics.get(params.agentId);
    if (baseMetric) {
      baseMetric.totalTasksProcessed = rec.totalTasksProcessed;
      baseMetric.successfulTasks = rec.successfulTasks;
      baseMetric.failedTasks = rec.failedTasks;
      baseMetric.averageRuntimeMs = rec.averageRuntimeMs;
    }

    const agent = this.db.agents.get(params.agentId);
    if (agent) {
      agent.successRate = Math.round(successRate);
      agent.reliability = Math.round(successRate);
      agent.averageRuntimeMs = rec.averageRuntimeMs;
    }

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.performance.updated',
      source: 'performance-manager',
      payload: { agentId: params.agentId, successRate, rewardScore: rec.rewardScore }
    }));

    return { ...rec };
  }
}
