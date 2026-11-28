/**
 * @file event-dispatcher.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Event Dispatcher.
 * Provides resilient publication, priority routing, delayed dispatches, retries, and dead-letter routing.
 *
 * @architecture Enterprise Messaging Foundation
 * @cohesion High - Dedicated to the asynchronous dispatching and delivery of events.
 * @coupling Low - Interfaces with EventStore and EventSubscriberManager.
 *
 * Purpose:
 *   Handles scheduling, retries, prioritizing, and physical delivery of EnterpriseEvent messages.
 *
 * Responsibilities:
 *   - Publish standard and broadcast events.
 *   - Route events to specific targets or wildcard subscribers.
 *   - Support delayed/deferred event execution.
 *   - Automatic retry dispatch with exponential backoff.
 *   - Route failed events to the Dead Letter Queue (DLQ).
 *
 * Dependencies:
 *   - event-contract.ts
 *   - event-subscriber.ts
 *   - event-store.ts
 *
 * Lifecycle:
 *   - Instantiated as a core service. Monitors retry queues during lifecycle.
 *
 * Integration Notes:
 *   - Dispatches synchronously/asynchronously to in-memory matching subscriptions.
 *
 * Future Extension Notes:
 *   - Can bind to AMQP / RabbitMQ exchange routing keys or Apache Kafka partition key dispatching.
 */

import { EnterpriseEvent, createEnterpriseEvent } from './event-contract';
import { EventSubscriberManager } from './event-subscriber';
import { EventStore } from './event-store';

export class EventDispatcher {
  private static instance: EventDispatcher;
  private subscriberManager: EventSubscriberManager;
  private eventStore: EventStore;
  private readonly maxRetries = 3;
  private readonly retryBackoffMs = 1000;

  constructor(
    subscriberManager: EventSubscriberManager = EventSubscriberManager.getInstance(),
    eventStore: EventStore = EventStore.getInstance()
  ) {
    this.subscriberManager = subscriberManager;
    this.eventStore = eventStore;
  }

  public static getInstance(): EventDispatcher {
    if (!EventDispatcher.instance) {
      EventDispatcher.instance = new EventDispatcher();
    }
    return EventDispatcher.instance;
  }

  /**
   * Publishes an event to all matching subscribers, storing durable events in the event store first.
   * Ephemeral high-frequency `runtime.heartbeat` ticks stay in memory (EventBus ring buffer + live subscribers)
   * so they do not bloat append-only disk logs.
   */
  public async publish(event: EnterpriseEvent): Promise<void> {
    // 1. Persist durable events to EventStore (skip ephemeral heartbeat spam)
    if (event.type !== 'runtime.heartbeat') {
      await this.eventStore.append(event);
    }

    // 2. Query Matched Subscriptions
    const subscriptions = this.subscriberManager.getMatchedSubscriptions(event);

    // 3. Dispatch to listeners in priority order
    for (const sub of subscriptions) {
      // Async dispatch so one subscriber crash/delay doesn't impact others
      setImmediate(() => this.executeDispatch(event, sub));
    }
  }

  /**
   * Utility helper to publish a quick event by parameters
   */
  public async publishRaw<T>(params: Parameters<typeof createEnterpriseEvent<T>>[0]): Promise<EnterpriseEvent<T>> {
    const event = createEnterpriseEvent(params);
    await this.publish(event);
    return event;
  }

  /**
   * Schedules an event to be published after a delay
   */
  public schedule(event: EnterpriseEvent, delayMs: number): void {
    setTimeout(() => {
      this.publish(event).catch(err => {
        console.error(`[EventDispatcher] Deferred publication failed for event ${event.id}:`, err);
      });
    }, delayMs);
  }

  /**
   * Internal executor with built-in retry mechanisms and DLQ routing
   */
  private async executeDispatch(event: EnterpriseEvent, subscription: any): Promise<void> {
    try {
      await subscription.handler(event);
    } catch (err: any) {
      console.error(
        `[EventDispatcher] Handler error on subscription ${subscription.id} for event type ${event.type}:`,
        err
      );
      
      // Check retry count
      if (event.retryCount < this.maxRetries) {
        const retryingEvent: EnterpriseEvent = {
          ...event,
          retryCount: event.retryCount + 1,
          metadata: {
            ...event.metadata,
            lastError: err.message || String(err),
            retryTimestamp: new Date().toISOString()
          }
        };
        const backoff = this.retryBackoffMs * Math.pow(2, event.retryCount);
        console.log(`[EventDispatcher] Scheduling retry #${retryingEvent.retryCount} in ${backoff}ms for event ${event.id}`);
        this.schedule(retryingEvent, backoff);
      } else {
        console.error(`[EventDispatcher] Max retries reached for event ${event.id}. Routing to DLQ.`);
        await this.routeToDLQ(event, err);
      }
    }
  }

  /**
   * Route failed events to Dead Letter Queue
   */
  private async routeToDLQ(event: EnterpriseEvent, error: Error): Promise<void> {
    const dlqEvent = createEnterpriseEvent({
      type: 'system.dead_letter',
      source: 'event-dispatcher',
      target: 'sre-console',
      priority: 'critical',
      payload: {
        originalEvent: event,
        failureReason: error.message || String(error),
        failedSubscriptionId: event.id
      }
    });
    // Append and broadcast directly
    await this.eventStore.append(dlqEvent);
    const subscriptions = this.subscriberManager.getMatchedSubscriptions(dlqEvent);
    for (const sub of subscriptions) {
      setImmediate(() => sub.handler(dlqEvent));
    }
  }
}
