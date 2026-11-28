/**
 * @file event-bus-monitor.ts
 * @description Distributed Event Bus Monitoring across all 12 core subsystems.
 */

export type SubsystemSource =
  | "Content Factory"
  | "Media Assets"
  | "Render Engine"
  | "Publisher"
  | "Worker"
  | "Scheduler"
  | "Decision Engine"
  | "Self Learning"
  | "Strategic"
  | "Executive"
  | "Business"
  | "Memory";

export interface BusEvent {
  eventId: string;
  timestamp: string;
  source: SubsystemSource;
  target: SubsystemSource;
  action: string;
  durationMs: number;
  success: boolean;
  retryCount: number;
  correlationId: string;
  payloadSummary?: string;
  errorMessage?: string;
}

class EventBusMonitor {
  private static instance: EventBusMonitor;
  private eventsRingBuffer: BusEvent[] = [];
  private readonly maxEvents = 500;

  private constructor() {
    this.seedInitialEvents();
  }

  public static getInstance(): EventBusMonitor {
    if (!EventBusMonitor.instance) {
      EventBusMonitor.instance = new EventBusMonitor();
    }
    return EventBusMonitor.instance;
  }

  public publishEvent(event: Omit<BusEvent, "eventId" | "timestamp">): BusEvent {
    const fullEvent: BusEvent = {
      eventId: `evt-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      timestamp: new Date().toISOString(),
      ...event
    };

    this.eventsRingBuffer.unshift(fullEvent);
    if (this.eventsRingBuffer.length > this.maxEvents) {
      this.eventsRingBuffer.pop();
    }

    return fullEvent;
  }

  public getEvents(source?: SubsystemSource, limit: number = 50): BusEvent[] {
    let result = this.eventsRingBuffer;
    if (source) {
      result = result.filter(e => e.source === source || e.target === source);
    }
    return result.slice(0, limit);
  }

  public getEventStats() {
    const total = this.eventsRingBuffer.length;
    const successes = this.eventsRingBuffer.filter(e => e.success).length;
    const failures = total - successes;
    const successRate = total > 0 ? Math.round((successes / total) * 1000) / 10 : 100;
    const avgDurationMs = total > 0 
      ? Math.round(this.eventsRingBuffer.reduce((acc, e) => acc + e.durationMs, 0) / total)
      : 0;

    return {
      totalEvents: total,
      successes,
      failures,
      successRatePercentage: successRate,
      averageDurationMs: avgDurationMs
    };
  }

  private seedInitialEvents() {
    const now = Date.now();
    const sampleEvents: Omit<BusEvent, "eventId" | "timestamp">[] = [
      {
        source: "Strategic",
        target: "Decision Engine",
        action: "POLICY_DIRECTIVE_ISSUED",
        durationMs: 14,
        success: true,
        retryCount: 0,
        correlationId: "trace-init-101",
        payloadSummary: "Strategic focus on AI DB zero-scale tech niche"
      },
      {
        source: "Decision Engine",
        target: "Content Factory",
        action: "VIDEO_CONCEPT_DISPATCHED",
        durationMs: 22,
        success: true,
        retryCount: 0,
        correlationId: "trace-init-101",
        payloadSummary: "Concept: Serverless PostgreSQL Scale-to-Zero Deep Dive"
      },
      {
        source: "Content Factory",
        target: "Media Assets",
        action: "ASSET_SYNTHESIS_REQUESTED",
        durationMs: 840,
        success: true,
        retryCount: 0,
        correlationId: "trace-init-101",
        payloadSummary: "Generated 16:9 Thumbnail & ElevenLabs Voice Audio"
      },
      {
        source: "Media Assets",
        target: "Render Engine",
        action: "RENDER_JOB_ENQUEUED",
        durationMs: 38,
        success: true,
        retryCount: 0,
        correlationId: "trace-init-101",
        payloadSummary: "MP4 Render Job enqueued with 1080p resolution"
      },
      {
        source: "Render Engine",
        target: "Publisher",
        action: "VIDEO_RENDER_COMPLETED",
        durationMs: 41200,
        success: true,
        retryCount: 0,
        correlationId: "trace-init-101",
        payloadSummary: "Rendered MP4 file ready for upload"
      },
      {
        source: "Publisher",
        target: "Worker",
        action: "YOUTUBE_RESUMABLE_UPLOAD_STARTED",
        durationMs: 18400,
        success: true,
        retryCount: 0,
        correlationId: "trace-init-101",
        payloadSummary: "Resumable upload completed, videoId: v_yt_9824"
      },
      {
        source: "Publisher",
        target: "Self Learning",
        action: "PUBLISH_ANALYTICS_DISPATCHED",
        durationMs: 120,
        success: true,
        retryCount: 0,
        correlationId: "trace-init-101",
        payloadSummary: "Metrics collected: CTR 12.4%, Impressions 18,400"
      },
      {
        source: "Self Learning",
        target: "Executive",
        action: "MODEL_WEIGHTS_UPDATED",
        durationMs: 65,
        success: true,
        retryCount: 0,
        correlationId: "trace-init-101",
        payloadSummary: "Recalibrated CTR weight from 0.85 to 0.92"
      }
    ];

    sampleEvents.forEach((evt, idx) => {
      this.eventsRingBuffer.push({
        eventId: `evt-seed-${idx + 1}`,
        timestamp: new Date(now - (sampleEvents.length - idx) * 120000).toISOString(),
        ...evt
      });
    });
  }
}

export const eventBusMonitor = EventBusMonitor.getInstance();
