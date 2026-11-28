/**
 * @file trace-context-manager.ts
 * @description Trace Context Manager for EAOS v2.
 * Propagates trace context header metadata, correlation IDs, parent span relationships, and W3C Trace Context standards.
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on trace context propagation, headers serialization/deserialization, and correlation context.
 */

export interface TraceContext {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  correlationId: string;
  sampled: boolean;
  attributes: Record<string, string>;
}

export class TraceContextManager {
  private static instance: TraceContextManager;
  private activeContexts: Map<string, TraceContext> = new Map();

  private constructor() {}

  public static getInstance(): TraceContextManager {
    if (!TraceContextManager.instance) {
      TraceContextManager.instance = new TraceContextManager();
    }
    return TraceContextManager.instance;
  }

  /**
   * Creates or updates a trace context.
   */
  public createContext(
    traceId: string,
    spanId: string,
    correlationId?: string,
    parentSpanId?: string
  ): TraceContext {
    const ctx: TraceContext = {
      traceId,
      spanId,
      parentSpanId,
      correlationId: correlationId || `corr-${Math.random().toString(36).substring(2, 8)}`,
      sampled: true,
      attributes: {}
    };

    this.activeContexts.set(spanId, ctx);
    return ctx;
  }

  public getContext(spanId: string): TraceContext | null {
    return this.activeContexts.get(spanId) || null;
  }
}
