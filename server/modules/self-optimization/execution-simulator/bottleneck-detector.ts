import { executeSimulationSteps, StepExecutionResult } from './step-runner.js';

export interface ModuleBottleneck {
  moduleId: string;
  moduleName: string;
  latencyPercent: number; // contribution to total pipeline latency
  congestionRating: 'HIGH' | 'MEDIUM' | 'LOW';
  remedyAction: string;
}

export function detectPipelineBottlenecks(): ModuleBottleneck[] {
  const steps = executeSimulationSteps();
  const totalLatency = steps.reduce((sum, s) => sum + s.latencyMs, 0);

  return steps.map(step => {
    const latencyPercent = Math.round((step.latencyMs / (totalLatency || 1)) * 100);
    
    let congestionRating: 'HIGH' | 'MEDIUM' | 'LOW' = 'LOW';
    let remedyAction = 'Execution speeds align with microsecond benchmarks.';

    if (step.latencyMs > 400) {
      congestionRating = 'HIGH';
      remedyAction = 'Optimize semantic search dimensions or expand indexing pools to split CPU loads.';
    } else if (step.latencyMs > 250) {
      congestionRating = 'MEDIUM';
      remedyAction = 'Consider thread caching or parallel block distribution across minor clusters.';
    }

    return {
      moduleId: step.moduleId,
      moduleName: step.moduleName,
      latencyPercent,
      congestionRating,
      remedyAction
    };
  });
}
