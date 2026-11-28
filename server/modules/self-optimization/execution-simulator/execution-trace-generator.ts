import { executeSimulationSteps, StepExecutionResult } from './step-runner.js';
import { generateReplayEvents, SimulatedReplayEvent } from './event-replay-engine.js';

export interface TraceSpan {
  spanId: string;
  moduleScope: string;
  actionName: string;
  startTime: string;
  durationMs: number;
  spanStatus: 'SUCCESS' | 'WARNING' | 'FAILED';
}

export interface CompleteExecutionTrace {
  traceId: string;
  overallStartTime: string;
  overallDurationMs: number;
  spans: TraceSpan[];
  events: SimulatedReplayEvent[];
}

export function compileExecutionTrace(): CompleteExecutionTrace {
  const steps = executeSimulationSteps();
  const events = generateReplayEvents();
  const baseDate = new Date(Date.now() - 3600 * 1000); // 1 hr ago

  let accumulatedMs = 0;
  const spans: TraceSpan[] = steps.map((step, idx) => {
    const spanStart = new Date(baseDate.getTime() + accumulatedMs);
    accumulatedMs += step.latencyMs;

    return {
      spanId: `SPAN-${step.moduleId}-${idx}`,
      moduleScope: step.moduleId,
      actionName: `Execution cycle of ${step.moduleName}`,
      startTime: spanStart.toISOString(),
      durationMs: step.latencyMs,
      spanStatus: step.executionStatus
    };
  });

  return {
    traceId: `TRACE-E2E-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
    overallStartTime: baseDate.toISOString(),
    overallDurationMs: accumulatedMs,
    spans,
    events
  };
}
