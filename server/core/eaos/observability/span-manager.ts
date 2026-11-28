/**
 * @file span-manager.ts
 * @description Span Manager for EAOS v2.
 * Manages span lifecycles, nested child span executions, duration tracking, error status annotations, and span event dispatching.
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on span creation, nested execution tracking, and span lifecycle event publishing.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface TraceSpan {
  spanId: string;
  traceId: string;
  parentSpanId?: string;
  operationName: string;
  startTimeMs: number;
  durationMs?: number;
  status: 'OK' | 'ERROR';
  attributes: Record<string, any>;
}

export class SpanManager {
  private static instance: SpanManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private spans: Map<string, TraceSpan> = new Map();

  private constructor() {}

  public static getInstance(): SpanManager {
    if (!SpanManager.instance) {
      SpanManager.instance = new SpanManager();
    }
    return SpanManager.instance;
  }

  /**
   * Creates a new execution span.
   */
  public async createSpan(
    traceId: string,
    operationName: string,
    parentSpanId?: string,
    attributes: Record<string, any> = {}
  ): Promise<TraceSpan> {
    const spanId = `sp-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`;

    const span: TraceSpan = {
      spanId,
      traceId,
      parentSpanId,
      operationName,
      startTimeMs: Date.now(),
      status: 'OK',
      attributes
    };

    this.spans.set(spanId, span);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'observability.span.created',
        source: 'span-manager',
        payload: { spanId, traceId, operationName, parentSpanId }
      })
    );

    return span;
  }

  /**
   * Closes a span recording its total duration.
   */
  public finishSpan(spanId: string, status: 'OK' | 'ERROR' = 'OK'): TraceSpan | null {
    const span = this.spans.get(spanId);
    if (!span) return null;

    span.durationMs = Date.now() - span.startTimeMs;
    span.status = status;
    this.spans.set(spanId, span);

    return span;
  }
}
