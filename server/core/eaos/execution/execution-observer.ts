/**
 * @file execution-observer.ts
 * @description Execution Observer for EAOS v2.
 * Collects runtime execution telemetry tracking latency, throughput, resource consumption, and step-level execution metrics.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on telemetry recording, metrics aggregation, and performance observation.
 */

export interface ExecutionTelemetry {
  executionId: string;
  latencyMs: number;
  memoryUsageMb: number;
  cpuPercent: number;
  tokensConsumed: number;
  qualityScore: number;
  recordedAt: Date;
}

export class ExecutionObserver {
  private static instance: ExecutionObserver;
  private telemetryStore: Map<string, ExecutionTelemetry[]> = new Map();

  private constructor() {}

  public static getInstance(): ExecutionObserver {
    if (!ExecutionObserver.instance) {
      ExecutionObserver.instance = new ExecutionObserver();
    }
    return ExecutionObserver.instance;
  }

  /**
   * Records execution telemetry for an active run.
   */
  public recordTelemetry(
    executionId: string,
    latencyMs: number,
    tokensConsumed: number,
    memoryUsageMb = 128,
    cpuPercent = 15,
    qualityScore = 95
  ): ExecutionTelemetry {
    const entry: ExecutionTelemetry = {
      executionId,
      latencyMs,
      memoryUsageMb,
      cpuPercent,
      tokensConsumed,
      qualityScore,
      recordedAt: new Date()
    };

    const existing = this.telemetryStore.get(executionId) || [];
    existing.push(entry);
    this.telemetryStore.set(executionId, existing);

    return entry;
  }

  public getTelemetry(executionId: string): ExecutionTelemetry[] {
    return this.telemetryStore.get(executionId) || [];
  }
}
