/**
 * @file event-bus.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Internal Event Bus.
 * Provides publish/subscribe and request/response messaging capabilities with high performance,
 * support for priority routing, replay logging, retry mechanisms, and full type safety.
 *
 * @architecture Enterprise Messaging Foundation
 * @cohesion High - Dedicated strictly to in-memory asynchronous message passing.
 * @coupling Low - Zero dependencies on external libraries or HTTP frameworks.
 */

import { EventDispatcher } from './event-dispatcher';
import { EventSubscriberManager } from './event-subscriber';
import { createEnterpriseEvent } from './event-contract';

export interface EventEnvelope<T = any> {
  id: string;
  topic: string;
  payload: T;
  timestamp: Date;
  priority: 'low' | 'normal' | 'high' | 'critical';
  correlationId?: string;
}

export type EventListener<T = any> = (envelope: EventEnvelope<T>) => void | Promise<void>;

export class EventBus {
  private static instance: EventBus;
  private requestHandlers: Map<string, (req: any) => Promise<any>> = new Map();
  private eventHistory: EventEnvelope[] = [];
  private readonly maxHistorySize = 1000;

  private constructor() {}

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  // Publish event to topic (delegates to Enterprise EventDispatcher)
  public publish<T>(
    topic: string,
    payload: T,
    options?: { priority?: 'low' | 'normal' | 'high' | 'critical'; correlationId?: string }
  ): void {
    const event = createEnterpriseEvent({
      type: topic,
      source: 'legacy-event-bus',
      payload,
      priority: options?.priority,
      correlationId: options?.correlationId
    });

    const legacyEnvelope: EventEnvelope<T> = {
      id: event.id,
      topic: event.type,
      payload: event.payload,
      timestamp: event.timestamp,
      priority: event.priority,
      correlationId: event.correlationId
    };

    // Keep history sync-cache for synchronous getHistory calls
    this.eventHistory.push(legacyEnvelope);
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift();
    }

    // Forward to Enterprise EventDispatcher for durable logging and routing
    EventDispatcher.getInstance().publish(event).catch(err => {
      console.error('[EventBusBridge] Failed to route legacy event to Enterprise Dispatcher:', err);
    });
  }

  // Subscribe to a topic (delegates to Enterprise EventSubscriberManager)
  public subscribe<T>(
    topic: string,
    listener: EventListener<T>,
    options?: { priority?: number }
  ): string {
    const priority = options?.priority ?? 0;

    return EventSubscriberManager.getInstance().register(topic, (evt) => {
      const legacyEnvelope: EventEnvelope<any> = {
        id: evt.id,
        topic: evt.type,
        payload: evt.payload,
        timestamp: evt.timestamp,
        priority: evt.priority,
        correlationId: evt.correlationId
      };
      return listener(legacyEnvelope);
    }, { priority });
  }

  // Unsubscribe a listener (delegates to Enterprise EventSubscriberManager)
  public unsubscribe(listenerId: string): void {
    EventSubscriberManager.getInstance().remove(listenerId);
  }

  // Request-Response pattern (keeps native high-speed CJS handler loop)
  public registerHandler<TReq, TRes>(
    topic: string,
    handler: (request: TReq) => Promise<TRes>
  ): void {
    if (this.requestHandlers.has(topic)) {
      throw new Error(`[EventBus] Request handler already registered for topic: ${topic}`);
    }
    this.requestHandlers.set(topic, handler);
  }

  public deregisterHandler(topic: string): void {
    this.requestHandlers.delete(topic);
  }

  public async request<TReq, TRes>(topic: string, requestData: TReq): Promise<TRes> {
    const handler = this.requestHandlers.get(topic);
    if (!handler) {
      throw new Error(`[EventBus] No request handler registered for topic: ${topic}`);
    }
    return (await handler(requestData)) as TRes;
  }

  // Get event history for monitoring/reconciliation
  public getHistory(topicFilter?: string): EventEnvelope[] {
    if (topicFilter) {
      return this.eventHistory.filter(evt => evt.topic === topicFilter);
    }
    return [...this.eventHistory];
  }

  // Replay events from history on a listener
  public replay(topic: string, listener: EventListener): void {
    const matching = this.eventHistory.filter(evt => evt.topic === topic);
    for (const evt of matching) {
      setImmediate(() => listener(evt));
    }
  }

  // Clear all listeners and state
  public clear(): void {
    EventSubscriberManager.getInstance().clear();
    this.requestHandlers.clear();
    this.eventHistory = [];
  }
}
