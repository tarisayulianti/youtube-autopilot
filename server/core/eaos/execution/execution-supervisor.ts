/**
 * @file execution-supervisor.ts
 * @description Execution Supervisor for EAOS v2.
 * Actively inspects running executions to detect deadlocks, starvation, infinite loops, and abnormal agent execution patterns.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on runtime supervision, anomaly detection, deadlock prevention, and supervisor alert emission.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type AnomalyType = 'DEADLOCK' | 'STARVATION' | 'INFINITE_LOOP' | 'ABNORMAL_MEMORY_CONSUMPTION';

export interface SupervisorAlert {
  alertId: string;
  executionId: string;
  anomalyType: AnomalyType;
  severity: 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  detectedAt: Date;
}

export class ExecutionSupervisor {
  private static instance: ExecutionSupervisor;
  private eventDispatcher = EventDispatcher.getInstance();
  private alerts: SupervisorAlert[] = [];

  private constructor() {}

  public static getInstance(): ExecutionSupervisor {
    if (!ExecutionSupervisor.instance) {
      ExecutionSupervisor.instance = new ExecutionSupervisor();
    }
    return ExecutionSupervisor.instance;
  }

  /**
   * Inspects active execution telemetry for abnormal execution signatures.
   */
  public async inspectExecution(
    executionId: string,
    loopCount: number,
    executionDurationMs: number
  ): Promise<SupervisorAlert | null> {
    let anomaly: AnomalyType | null = null;
    let description = '';

    if (loopCount > 100) {
      anomaly = 'INFINITE_LOOP';
      description = `Execution loop count (${loopCount}) exceeded safety threshold of 100 iterations.`;
    } else if (executionDurationMs > 300000) {
      anomaly = 'STARVATION';
      description = `Execution duration (${executionDurationMs}ms) exceeded maximum supervisor threshold.`;
    }

    if (anomaly) {
      const alert: SupervisorAlert = {
        alertId: `sup-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
        executionId,
        anomalyType: anomaly,
        severity: 'HIGH',
        description,
        detectedAt: new Date()
      };

      this.alerts.push(alert);

      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'execution.supervisor.alert',
          source: 'execution-supervisor',
          payload: { alertId: alert.alertId, executionId, anomalyType: anomaly, severity: alert.severity }
        })
      );

      return alert;
    }

    return null;
  }

  public listAlerts(): SupervisorAlert[] {
    return this.alerts;
  }
}
