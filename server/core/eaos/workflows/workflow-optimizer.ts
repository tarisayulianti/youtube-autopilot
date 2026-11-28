/**
 * @file workflow-optimizer.ts
 * @description EAOS v2 Workflow Optimization Engine.
 * Analyzes historical metrics, queue latencies, and agent success rates to recommend optimal execution order, delegation, and scheduling.
 *
 * @architecture Enterprise Autonomous Workflow Engine
 * @cohesion High - Strictly focuses on pattern matching, recommendation heuristics, and reinforcement learning inputs.
 * @coupling Low - Interfaces with WorkflowMonitor, WorkflowRegistry, and AgentPerformanceManager.
 */

import { WorkflowMonitor } from './workflow-monitor';
import { WorkflowRegistry } from './workflow-registry';
import { AgentPerformanceManager } from '../agents/performance-manager';
import { agentDb } from '../../../modules/agent-orchestrator/agent-db';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface WorkflowOptimizationRecommendation {
  type: 'EXECUTION_ORDER' | 'DELEGATION' | 'SCHEDULING';
  targetWorkflowId: string;
  confidenceScore: number; // 0 to 100
  description: string;
  suggestedChanges: Record<string, any>;
  impactEstimation: string;
}

export class WorkflowOptimizationEngine {
  private static instance: WorkflowOptimizationEngine;
  private monitor: WorkflowMonitor;
  private registry: WorkflowRegistry;
  private performanceManager: AgentPerformanceManager;
  private dispatcher: EventDispatcher;

  // Future reinforcement learning policy weight vectors
  private policyWeights: Map<string, number> = new Map([
    ['delegation_success_rate_weight', 0.5],
    ['execution_speed_weight', 0.3],
    ['queue_latency_weight', 0.2]
  ]);

  constructor(
    monitor: WorkflowMonitor = WorkflowMonitor.getInstance(),
    registry: WorkflowRegistry = WorkflowRegistry.getInstance(),
    performanceManager: AgentPerformanceManager = AgentPerformanceManager.getInstance(),
    dispatcher: EventDispatcher = EventDispatcher.getInstance()
  ) {
    this.monitor = monitor;
    this.registry = registry;
    this.performanceManager = performanceManager;
    this.dispatcher = dispatcher;
  }

  public static getInstance(): WorkflowOptimizationEngine {
    if (!WorkflowOptimizationEngine.instance) {
      WorkflowOptimizationEngine.instance = new WorkflowOptimizationEngine();
    }
    return WorkflowOptimizationEngine.instance;
  }

  /**
   * Evaluates system logs to emit optimization recommendations
   */
  public async generateRecommendations(): Promise<WorkflowOptimizationRecommendation[]> {
    const recommendations: WorkflowOptimizationRecommendation[] = [];
    const metrics = await this.monitor.getObservabilityMetrics();
    const workflows = await this.registry.listWorkflows();

    // Loop through each workflow to perform tailored structural optimizations
    for (const wf of workflows) {
      // 1. Analyze Bottlenecks to recommend Execution Order parallelization
      const wfSteps = wf.steps;
      const bottleneckSteps = metrics.bottlenecks.filter(b => 
        wfSteps.some(s => s.id === b.stepId)
      );

      if (bottleneckSteps.length > 1) {
        // High latency detected across multiple sequential steps. Suggest parallel execution.
        recommendations.push({
          type: 'EXECUTION_ORDER',
          targetWorkflowId: wf.workflowId,
          confidenceScore: 85,
          description: `Optimize step sequencing by parallelizing independent bottleneck steps.`,
          suggestedChanges: {
            stepsToGroupInParallel: bottleneckSteps.map(b => b.stepId),
            recommendedStructureType: 'parallel'
          },
          impactEstimation: `Could reduce overall workflow execution time by up to 35%.`
        });
      }

      // 2. Query Agent Performance to recommend better delegation candidates
      for (const step of wfSteps) {
        const caps = step.agentCapabilities || [];
        if (caps.length > 0 && step.assignedAgentId) {
          const stats = await this.performanceManager.getPerformance(step.assignedAgentId);
          const agent = stats ? agentDb.agents.get(step.assignedAgentId) : null;
          // If the assigned agent is degraded or has success rate lower than 95%, evaluate alternatives
          if (stats && agent && (agent.successRate < 95 || agent.health === 'DEGRADED')) {
            recommendations.push({
              type: 'DELEGATION',
              targetWorkflowId: wf.workflowId,
              confidenceScore: 92,
              description: `De-allocate degraded Agent "${step.assignedAgentId}" from step "${step.id}".`,
              suggestedChanges: {
                stepId: step.id,
                currentAgentId: step.assignedAgentId,
                recommendedAgentId: 'agent-executive', // fallback to more stable system supervisor
                reason: `Primary agent has degraded reliability (${agent.successRate}% success rate).`
              },
              impactEstimation: `Will maximize task completion rates and prevent DLQ escalations.`
            });
          }
        }
      }

      // 3. Recommend Better Scheduling periods if total queues are high
      if (metrics.runningCount > 5) {
        recommendations.push({
          type: 'SCHEDULING',
          targetWorkflowId: wf.workflowId,
          confidenceScore: 78,
          description: `Queue density is high (${metrics.runningCount} active instances). Transition non-urgent workloads to off-peak slots.`,
          suggestedChanges: {
            deferredSchedulingRecommended: true,
            suggestedDelaySeconds: 1800
          },
          impactEstimation: `Eases active system CPU and memory load, lowering step latencies by 20%.`
        });
      }
    }

    // Publish event summarizing optimization updates
    if (recommendations.length > 0) {
      await this.dispatcher.publish(createEnterpriseEvent({
        type: 'workflow.optimized',
        source: 'workflow-optimizer',
        payload: { recommendationsCount: recommendations.length, timestamp: new Date().toISOString() }
      }));
    }

    return recommendations;
  }

  /**
   * Reinforcement Learning: updates policy weights using a reward signal feedback loop
   */
  public async feedReward(policyKey: string, reward: number): Promise<void> {
    const currentWeight = this.policyWeights.get(policyKey) || 0.5;
    const learningRate = 0.05;
    const updatedWeight = Math.max(0.1, Math.min(1.0, currentWeight + learningRate * reward));
    this.policyWeights.set(policyKey, updatedWeight);

    console.log(`[WorkflowOptimizationEngine] Reinforcement Learning weight updated: "${policyKey}" = ${updatedWeight.toFixed(4)}`);
  }
}
