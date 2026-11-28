/**
 * @file distributed-tracing-manager.ts
 * @description Distributed Tracing Manager for EAOS v2.
 * Coordinates distributed trace flows across workflows, AI agents, enterprise microservices, and execution runtimes.
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on distributed trace registration, trace lifecycle, and end-to-end telemetry correlation.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface ActiveTrace {
  traceId: string;
  name: string;
  rootSpanId: string;
  status: 'ACTIVE' | 'COMPLETED' | 'ERROR';
  startedAt: Date;
}

export class DistributedTracingManager {
  private static instance: DistributedTracingManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private traces: Map<string, ActiveTrace> = new Map();

  private constructor() {}

  public static getInstance(): DistributedTracingManager {
    if (!DistributedTracingManager.instance) {
      DistributedTracingManager.instance = new DistributedTracingManager();
    }
    return DistributedTracingManager.instance;
  }

  /**
   * Starts a new distributed trace.
   */
  public async startTrace(name: string, traceId?: string): Promise<ActiveTrace> {
    const tid = traceId || `tr-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`;
    const rootSpanId = `sp-${Math.random().toString(36).substring(2, 8)}`;

    const trace: ActiveTrace = {
      traceId: tid,
      name,
      rootSpanId,
      status: 'ACTIVE',
      startedAt: new Date()
    };

    this.traces.set(tid, trace);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'observability.trace.started',
        source: 'distributed-tracing-manager',
        payload: { traceId: tid, name, rootSpanId }
      })
    );

    return trace;
  }

  /**
   * Completes an active trace.
   */
  public async completeTrace(traceId: string, status: 'COMPLETED' | 'ERROR' = 'COMPLETED'): Promise<ActiveTrace | null> {
    const trace = this.traces.get(traceId);
    if (!trace) return null;

    trace.status = status;
    this.traces.set(traceId, trace);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'observability.trace.completed',
        source: 'distributed-tracing-manager',
        payload: { traceId, status }
      })
    );

    return trace;
  }

  public getTrace(traceId: string): ActiveTrace | null {
    return this.traces.get(traceId) || null;
  }
}
