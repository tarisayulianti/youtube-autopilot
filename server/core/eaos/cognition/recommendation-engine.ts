/**
 * @file recommendation-engine.ts
 * @description Enterprise Cognitive Recommendation Engine for EAOS v2.
 * Synthesizes advisory blueprints across operations, workflows, agents, deployments, and infrastructure resources.
 * Note: Never triggers automatic modifications; maintains pure advisement boundaries.
 *
 * @architecture AI Cognitive Layer
 * @cohesion High - Focused on structural recommendations generation and rationalization.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type RecommendationCategory =
  | 'WORKFLOW_IMPROVEMENT'
  | 'RUNTIME_OPTIMIZATION'
  | 'AGENT_REPLACEMENT'
  | 'DEPLOYMENT_STRATEGY'
  | 'INFRASTRUCTURE_OPTIMIZATION';

export interface EnterpriseRecommendation {
  id: string;
  category: RecommendationCategory;
  title: string;
  advisoryText: string;
  rationale: string;          // Architectural reasoning explaining the suggestion
  impactLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  estimatedSavingsMs?: number;
  calculatedAt: string;
}

export class RecommendationEngine {
  private static instance: RecommendationEngine;
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {}

  public static getInstance(): RecommendationEngine {
    if (!RecommendationEngine.instance) {
      RecommendationEngine.instance = new RecommendationEngine();
    }
    return RecommendationEngine.instance;
  }

  /**
   * Generates recommendations to transition sequential workflow tasks into parallel paths.
   */
  public async recommendWorkflowImprovement(workflowId: string, nodeCount: number, meanDurationMs: number): Promise<EnterpriseRecommendation> {
    const id = `rec_wf_${Math.random().toString(36).substring(2, 11)}`;
    const now = new Date().toISOString();

    const title = `Transition Sequential Nodes to Parallel Executions for Workflow ${workflowId}`;
    const advisoryText = `We advise grouping non-interdependent nodes within workflow "${workflowId}" to execute concurrently using modern event channels.`;
    const rationale = `The active workflow contains ${nodeCount} serial nodes taking ${meanDurationMs}ms. Parallelization of independent tasks will bypass line congestion, saving substantial execution latency.`;
    
    const estimatedSavingsMs = Math.round(meanDurationMs * 0.40); // estimate 40% reduction

    const recommendation: EnterpriseRecommendation = {
      id,
      category: 'WORKFLOW_IMPROVEMENT',
      title,
      advisoryText,
      rationale,
      impactLevel: meanDurationMs > 5000 ? 'HIGH' : 'MEDIUM',
      estimatedSavingsMs,
      calculatedAt: now
    };

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.recommendation.created',
        source: 'recommendation-engine',
        payload: recommendation
      })
    );

    return recommendation;
  }

  /**
   * Proposes runtime configurations to downscale idle resources or upscale during spikes.
   */
  public async recommendRuntimeOptimization(averageCpuPercent: number, peakCpuPercent: number): Promise<EnterpriseRecommendation> {
    const id = `rec_run_${Math.random().toString(36).substring(2, 11)}`;
    const now = new Date().toISOString();

    let title = '';
    let advisoryText = '';
    let rationale = '';
    let impactLevel: EnterpriseRecommendation['impactLevel'] = 'LOW';

    if (averageCpuPercent < 15 && peakCpuPercent < 40) {
      title = 'Consolidate Underutilized Operating Runtimes';
      advisoryText = 'Decrease container capacity provisioning limits to 0.5 vCPU and 512MB RAM.';
      rationale = `Average CPU utilization remains extremely low at ${averageCpuPercent}%. Rightsizing resource allotments prevents waste.`;
      impactLevel = 'MEDIUM';
    } else if (peakCpuPercent > 90) {
      title = 'Provision Auto-Scaling Elastic Thresholds';
      advisoryText = 'Add trigger scaling rules when CPU exceeds 75% for more than 3 minutes.';
      rationale = `Peak processor spikes hit critical limits at ${peakCpuPercent}%. Scale-out prevents thrashing or memory execution failures.`;
      impactLevel = 'CRITICAL';
    } else {
      title = 'Maintain Stable Resource Profile';
      advisoryText = 'No runtime scale changes required. Baseline allocations match demand metrics.';
      rationale = 'CPU load stays stable within optimal 40-70% operating efficiency margins.';
      impactLevel = 'LOW';
    }

    const recommendation: EnterpriseRecommendation = {
      id,
      category: 'RUNTIME_OPTIMIZATION',
      title,
      advisoryText,
      rationale,
      impactLevel,
      calculatedAt: now
    };

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.recommendation.created',
        source: 'recommendation-engine',
        payload: recommendation
      })
    );

    return recommendation;
  }

  /**
   * Flags sluggish or error-prone agents for human supervised swaps.
   */
  public async recommendAgentReplacement(agentId: string, errorRate: number, latencyMs: number): Promise<EnterpriseRecommendation> {
    const id = `rec_agt_${Math.random().toString(36).substring(2, 11)}`;
    const now = new Date().toISOString();

    const title = `Evaluate Substitution / Tuning for Agent: ${agentId}`;
    const advisoryText = `We recommend replacing or updating the instruction sets for Agent "${agentId}" with a specialized sub-agent or larger model.`;
    const rationale = `Agent error rates have reached ${Math.round(errorRate * 100)}% with average completion times of ${latencyMs}ms, exceeding acceptable performance guidelines.`;

    const recommendation: EnterpriseRecommendation = {
      id,
      category: 'AGENT_REPLACEMENT',
      title,
      advisoryText,
      rationale,
      impactLevel: errorRate > 0.25 ? 'HIGH' : 'MEDIUM',
      calculatedAt: now
    };

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.recommendation.created',
        source: 'recommendation-engine',
        payload: recommendation
      })
    );

    return recommendation;
  }

  /**
   * Recommends optimal canary or rolling deployment strategy depending on risk profiles.
   */
  public async recommendDeploymentStrategy(changeRiskScore: number): Promise<EnterpriseRecommendation> {
    const id = `rec_dep_${Math.random().toString(36).substring(2, 11)}`;
    const now = new Date().toISOString();

    let title = '';
    let advisoryText = '';
    let rationale = '';
    let impactLevel: EnterpriseRecommendation['impactLevel'] = 'LOW';

    if (changeRiskScore > 0.70) {
      title = 'Mandate 5% Staged Canary Rollout';
      advisoryText = 'Route only 5% of active company traffic to the release branch for the first 4 hours.';
      rationale = `High estimated deployment risk of ${(changeRiskScore * 100).toFixed(0)}%. Staged gates protect system availability.`;
      impactLevel = 'CRITICAL';
    } else if (changeRiskScore > 0.35) {
      title = 'Execute Blue-Green Switchover';
      advisoryText = 'Deploy new bundle to secondary zone, then execute a safe DNS flip.';
      rationale = `Moderate deployment risk of ${(changeRiskScore * 100).toFixed(0)}%. Blue-green paths ensure instant rollback.`;
      impactLevel = 'HIGH';
    } else {
      title = 'Standard Rolling Deployment';
      advisoryText = 'Execute automated sequential rolling host replacement.';
      rationale = 'Deployment metrics represent very low structural risk.';
      impactLevel = 'LOW';
    }

    const recommendation: EnterpriseRecommendation = {
      id,
      category: 'DEPLOYMENT_STRATEGY',
      title,
      advisoryText,
      rationale,
      impactLevel,
      calculatedAt: now
    };

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.recommendation.created',
        source: 'recommendation-engine',
        payload: recommendation
      })
    );

    return recommendation;
  }
}
