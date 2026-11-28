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
    // HONESTY (Worker 8): CPU/memori dulu diacak (40-75% / 150-350MB).
    // Kini nilai nyata dari proses: CPU rata-rata sejak start dan RSS.
    const baseLatency = state.lastExecutionTimeMs;
    const cpuTimes = process.cpuUsage();
    const cpuUtilizationPercent = process.uptime() > 0
      ? Math.round(((cpuTimes.user + cpuTimes.system) / (process.uptime() * 1e6)) * 100)
      : 0;
    const memoryCommittedMb = Math.round(process.memoryUsage().rss / 1024 / 1024);
    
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
