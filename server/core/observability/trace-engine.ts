/**
 * @file trace-engine.ts
 * @description End-to-End System Trace Engine tracking pipeline execution across traceIds.
 */

export interface TraceSpan {
  spanId: string;
  stepName: string;
  subsystem: string;
  startTime: string;
  endTime?: string;
  durationMs?: number;
  status: "IN_PROGRESS" | "COMPLETED" | "FAILED";
  metadata?: Record<string, any>;
}

export interface ExecutionTrace {
  traceId: string;
  title: string;
  startTime: string;
  endTime?: string;
  totalDurationMs?: number;
  status: "ACTIVE" | "COMPLETED" | "FAILED";
  spans: TraceSpan[];
}

class TraceEngine {
  private static instance: TraceEngine;
  private traces: Map<string, ExecutionTrace> = new Map();

  private constructor() {
    this.seedInitialTraces();
  }

  public static getInstance(): TraceEngine {
    if (!TraceEngine.instance) {
      TraceEngine.instance = new TraceEngine();
    }
    return TraceEngine.instance;
  }

  public startTrace(title: string): ExecutionTrace {
    const traceId = `tr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const trace: ExecutionTrace = {
      traceId,
      title,
      startTime: new Date().toISOString(),
      status: "ACTIVE",
      spans: []
    };
    this.traces.set(traceId, trace);
    return trace;
  }

  public addSpan(traceId: string, span: Omit<TraceSpan, "spanId">): TraceSpan | null {
    const trace = this.traces.get(traceId);
    if (!trace) return null;

    const fullSpan: TraceSpan = {
      spanId: `sp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...span
    };

    trace.spans.push(fullSpan);
    return fullSpan;
  }

  public completeTrace(traceId: string, status: "COMPLETED" | "FAILED" = "COMPLETED"): ExecutionTrace | null {
    const trace = this.traces.get(traceId);
    if (!trace) return null;

    trace.endTime = new Date().toISOString();
    trace.status = status;
    const start = new Date(trace.startTime).getTime();
    const end = new Date(trace.endTime).getTime();
    trace.totalDurationMs = end - start;

    return trace;
  }

  public getTraces(limit: number = 20): ExecutionTrace[] {
    return Array.from(this.traces.values())
      .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
      .slice(0, limit);
  }

  public getTraceById(traceId: string): ExecutionTrace | undefined {
    return this.traces.get(traceId);
  }

  private seedInitialTraces() {
    const trace1 = this.startTrace("Autopilot Video Pipeline: Scale-to-Zero Serverless DB");
    
    this.addSpan(trace1.traceId, {
      stepName: "Trend Discovery",
      subsystem: "Strategic",
      startTime: new Date(Date.now() - 3600000).toISOString(),
      endTime: new Date(Date.now() - 3595000).toISOString(),
      durationMs: 5000,
      status: "COMPLETED",
      metadata: { keyword: "Serverless Postgres", confidence: 0.94 }
    });

    this.addSpan(trace1.traceId, {
      stepName: "Research & Script Synthesis",
      subsystem: "Content Factory",
      startTime: new Date(Date.now() - 3595000).toISOString(),
      endTime: new Date(Date.now() - 3585000).toISOString(),
      durationMs: 10000,
      status: "COMPLETED",
      metadata: { model: "gemini-3.6-flash", scriptLengthWords: 420 }
    });

    this.addSpan(trace1.traceId, {
      stepName: "Thumbnail & Audio Render",
      subsystem: "Media Assets",
      startTime: new Date(Date.now() - 3585000).toISOString(),
      endTime: new Date(Date.now() - 3570000).toISOString(),
      durationMs: 15000,
      status: "COMPLETED",
      metadata: { thumbnailProvider: "Imagen 3.1", voiceProvider: "ElevenLabs" }
    });

    this.addSpan(trace1.traceId, {
      stepName: "FFmpeg Timeline Composition",
      subsystem: "Render Engine",
      startTime: new Date(Date.now() - 3570000).toISOString(),
      endTime: new Date(Date.now() - 3520000).toISOString(),
      durationMs: 50000,
      status: "COMPLETED",
      metadata: { resolution: "1080p", fps: 60 }
    });

    this.addSpan(trace1.traceId, {
      stepName: "Resumable YouTube Upload",
      subsystem: "Publisher",
      startTime: new Date(Date.now() - 3520000).toISOString(),
      endTime: new Date(Date.now() - 3500000).toISOString(),
      durationMs: 20000,
      status: "COMPLETED",
      metadata: { videoId: "v_demo_9824", uploadType: "resumable" }
    });

    this.addSpan(trace1.traceId, {
      stepName: "Self-Learning Calibration",
      subsystem: "Self Learning",
      startTime: new Date(Date.now() - 3500000).toISOString(),
      endTime: new Date(Date.now() - 3498000).toISOString(),
      durationMs: 2000,
      status: "COMPLETED",
      metadata: { calibratedMetric: "CTR_WEIGHT" }
    });

    this.completeTrace(trace1.traceId, "COMPLETED");
  }
}

export const traceEngine = TraceEngine.getInstance();
