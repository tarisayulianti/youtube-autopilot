import { emulateSystemStates, ModuleEmulatedState } from './state-emulator.js';

export interface StepExecutionResult {
  stepIndex: number;
  moduleId: string;
  moduleName: string;
  executionStatus: 'SUCCESS' | 'WARNING' | 'FAILED';
  latencyMs: number;
  systemAdvisoryAlerts: string[];
  cpuUtilizationPercent: number;
  memoryCommittedMb: number;
}

export function executeSimulationSteps(): StepExecutionResult[] {
  const states = emulateSystemStates();
  return states.map((state, index) => {
    // Inject deterministic simulated step behavior
    const baseLatency = state.lastExecutionTimeMs;
    const cpuUtilizationPercent = Math.round(40 + Math.random() * 35);
    const memoryCommittedMb = Math.round(150 + Math.random() * 200);
    
    let executionStatus: 'SUCCESS' | 'WARNING' | 'FAILED' = 'SUCCESS';
    const systemAdvisoryAlerts: string[] = [];

    if (state.healthScore < 94) {
      executionStatus = 'WARNING';
      systemAdvisoryAlerts.push(`Telemetry warning: Health is ${state.healthScore}%. Slight compaction delay.`);
    }

    return {
      stepIndex: index + 1,
      moduleId: state.moduleId,
      moduleName: state.moduleName,
      executionStatus,
      latencyMs: baseLatency,
      systemAdvisoryAlerts,
      cpuUtilizationPercent,
      memoryCommittedMb
    };
  });
}
