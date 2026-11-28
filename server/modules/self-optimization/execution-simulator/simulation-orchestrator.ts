import { compileExecutionTrace, CompleteExecutionTrace } from './execution-trace-generator.js';
import { calculatePerformanceScores, PerformanceScore } from './performance-score-engine.js';
import { detectPipelineBottlenecks, ModuleBottleneck } from './bottleneck-detector.js';
import { collectPipelineTelemetry, TelemetryMetrics } from './telemetry-collector.js';
import { executeSimulationSteps, StepExecutionResult } from './step-runner.js';
import { generateReplayEvents, SimulatedReplayEvent } from './event-replay-engine.js';

export interface CompleteSimulationReport {
  timestamp: string;
  trace: CompleteExecutionTrace;
  performance: PerformanceScore;
  bottlenecks: ModuleBottleneck[];
  telemetry: TelemetryMetrics;
  steps: StepExecutionResult[];
  events: SimulatedReplayEvent[];
}

export function buildCompleteSimulationReport(): CompleteSimulationReport {
  const trace = compileExecutionTrace();
  const performance = calculatePerformanceScores();
  const bottlenecks = detectPipelineBottlenecks();
  const telemetry = collectPipelineTelemetry();
  const steps = executeSimulationSteps();
  const events = generateReplayEvents();

  return {
    timestamp: new Date().toISOString(),
    trace,
    performance,
    bottlenecks,
    telemetry,
    steps,
    events
  };
}
