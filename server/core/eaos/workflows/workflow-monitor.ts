/**
 * @file workflow-monitor.ts
 * @description EAOS v2 Workflow Monitor.
 * Provides real-time metrics, bottleneck analysis, step latency measurements, and common failure reason summaries.
 *
 * @architecture Enterprise Autonomous Workflow Engine
 * @cohesion High - Strictly coordinates observability, diagnostics, and metrics aggregation.
 * @coupling Low - Queries WorkflowEngine to extract current and historical performance states.
 */

import { WorkflowEngine } from './workflow-engine';

export interface WorkflowObservabilityMetrics {
  totalInstances: number;
  runningCount: number;
  pausedCount: number;
  completedCount: number;
  failedCount: number;
  cancelledCount: number;
  averageExecutionTimeMs: number;
  bottlenecks: {
    stepId: string;
    averageDurationMs: number;
    failureRate: number;
  }[];
  failureReasons: {
    reason: string;
    count: number;
  }[];
}

export class WorkflowMonitor {
  private static instance: WorkflowMonitor;
  private workflowEngine: WorkflowEngine;

  constructor(workflowEngine: WorkflowEngine = WorkflowEngine.getInstance()) {
    this.workflowEngine = workflowEngine;
  }

  public static getInstance(): WorkflowMonitor {
    if (!WorkflowMonitor.instance) {
      WorkflowMonitor.instance = new WorkflowMonitor();
    }
    return WorkflowMonitor.instance;
  }

  /**
   * Dynamically aggregates active and historical execution logs into structured observability metrics
   */
  public async getObservabilityMetrics(): Promise<WorkflowObservabilityMetrics> {
    const instances = await this.workflowEngine.listWorkflowInstances();
    
    let running = 0;
    let paused = 0;
    let completed = 0;
    let failed = 0;
    let cancelled = 0;

    let totalDurationMs = 0;
    let completedCountWithDuration = 0;

    const stepDurations: Record<string, number[]> = {};
    const stepFailures: Record<string, number> = {};
    const stepAttempts: Record<string, number> = {};

    const reasonsMap: Record<string, number> = {};

    for (const instance of instances) {
      // 1. Core status classification
      switch (instance.status) {
        case 'RUNNING':
        case 'COMPENSATING':
          running++;
          break;
        case 'PAUSED':
          paused++;
          break;
        case 'COMPLETED':
          completed++;
          break;
        case 'FAILED':
          failed++;
          break;
        case 'CANCELLED':
          cancelled++;
          break;
      }

      // 2. Compute aggregate durations
      if (instance.status === 'COMPLETED') {
        const start = new Date(instance.createdAt).getTime();
        const end = new Date(instance.updatedAt).getTime();
        const duration = end - start;
        if (duration >= 0) {
          totalDurationMs += duration;
          completedCountWithDuration++;
        }
      }

      // 3. Track reasons of failure
      if (instance.status === 'FAILED') {
        // Collect error from all steps
        let primaryError = 'Unknown error';
        for (const key of Object.keys(instance.stepStatuses)) {
          const err = instance.stepStatuses[key].error;
          if (err) {
            primaryError = err;
            break;
          }
        }
        reasonsMap[primaryError] = (reasonsMap[primaryError] || 0) + 1;
      }

      // 4. Compute fine-grained step metrics
      for (const [stepId, state] of Object.entries(instance.stepStatuses)) {
        stepAttempts[stepId] = (stepAttempts[stepId] || 0) + 1;

        if (state.status === 'FAILED') {
          stepFailures[stepId] = (stepFailures[stepId] || 0) + 1;
        }

        if (state.startedAt && state.completedAt) {
          const sTime = new Date(state.startedAt).getTime();
          const eTime = new Date(state.completedAt).getTime();
          const dur = eTime - sTime;
          if (dur >= 0) {
            if (!stepDurations[stepId]) {
              stepDurations[stepId] = [];
            }
            stepDurations[stepId].push(dur);
          }
        }
      }
    }

    // 5. Analyze bottlenecks
    const bottlenecks = Object.keys(stepDurations).map(stepId => {
      const durs = stepDurations[stepId];
      const avgDur = durs.reduce((a, b) => a + b, 0) / durs.length;
      const fails = stepFailures[stepId] || 0;
      const atts = stepAttempts[stepId] || 1;

      return {
        stepId,
        averageDurationMs: Math.round(avgDur),
        failureRate: Math.round((fails / atts) * 100)
      };
    }).sort((a, b) => b.averageDurationMs - a.averageDurationMs);

    // 6. Aggregate failure reasons
    const failureReasons = Object.entries(reasonsMap).map(([reason, count]) => ({
      reason,
      count
    })).sort((a, b) => b.count - a.count);

    return {
      totalInstances: instances.length,
      runningCount: running,
      pausedCount: paused,
      completedCount: completed,
      failedCount: failed,
      cancelledCount: cancelled,
      averageExecutionTimeMs: completedCountWithDuration > 0 ? Math.round(totalDurationMs / completedCountWithDuration) : 0,
      bottlenecks: bottlenecks.slice(0, 5), // Return top 5 slowest bottleneck steps
      failureReasons
    };
  }
}
