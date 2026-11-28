import { executeSimulationSteps, StepExecutionResult } from './step-runner.js';

export interface TelemetryMetrics {
  totalLatencyMs: number;
  averageCpuUtilization: number;
  peakMemoryUsageMb: number;
  totalThroughputKps: number; // Keys / transactions per second
  overallReliabilityPercent: number;
}

export function collectPipelineTelemetry(): TelemetryMetrics {
  const steps = executeSimulationSteps();
  const totalLatencyMs = steps.reduce((sum, s) => sum + s.latencyMs, 0);
  const averageCpuUtilization = Math.round(
    steps.reduce((sum, s) => sum + s.cpuUtilizationPercent, 0) / (steps.length || 1)
  );
  const peakMemoryUsageMb = Math.max(...steps.map(s => s.memoryCommittedMb));
  const overallReliabilityPercent = 99; // Mock pipeline reliability index

  return {
    totalLatencyMs,
    averageCpuUtilization,
    peakMemoryUsageMb,
    totalThroughputKps: 18.4,
    overallReliabilityPercent
  };
}
