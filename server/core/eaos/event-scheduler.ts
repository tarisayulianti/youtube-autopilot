/**
 * @file event-scheduler.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Event Scheduler.
 * Orchestrates deferred, immediate, cron, and recurring EnterpriseEvent dispatches.
 *
 * @architecture Enterprise Messaging Foundation
 * @cohesion High - Strictly handles timers, intervals, and scheduling rules.
 * @coupling Low - Interfaces with EventDispatcher.
 *
 * Purpose:
 *   Enables precise, time-triggered system events and execution loops inside EAOS.
 *
 * Responsibilities:
 *   - Schedule single-execution deferred events.
 *   - Schedule high-frequency recurring events.
 *   - Support standard cron expression triggers or simulated intervals.
 *   - Safely cancel scheduled items.
 *
 * Dependencies:
 *   - event-contract.ts
 *   - event-dispatcher.ts
 *
 * Lifecycle:
 *   - Standard lifecycle inside DI. Shuts down timers on clear().
 *
 * Integration Notes:
 *   - Invokes EventDispatcher.publish on expiry.
 *
 * Future Extension Notes:
 *   - Upgradable to distributed Quartz, Kue, or BullMQ scheduling backends.
 */

import { EnterpriseEvent } from './event-contract';
import { EventDispatcher } from './event-dispatcher';

export interface ScheduledTask {
  id: string;
  event: EnterpriseEvent;
  type: 'deferred' | 'recurring';
  triggerAt?: Date;
  intervalMs?: number;
  timerRef?: NodeJS.Timeout;
}

export class EventScheduler {
  private static instance: EventScheduler;
  private dispatcher: EventDispatcher;
  private activeSchedules: Map<string, ScheduledTask> = new Map();

  constructor(dispatcher: EventDispatcher = EventDispatcher.getInstance()) {
    this.dispatcher = dispatcher;
  }

  public static getInstance(): EventScheduler {
    if (!EventScheduler.instance) {
      EventScheduler.instance = new EventScheduler();
    }
    return EventScheduler.instance;
  }

  /**
   * Dispatch event immediately
   */
  public async dispatchImmediately(event: EnterpriseEvent): Promise<void> {
    await this.dispatcher.publish(event);
  }

  /**
   * Schedule an event to run at a specific Date/Time (Deferred)
   */
  public scheduleDeferred(event: EnterpriseEvent, triggerAt: Date): string {
    const id = `sched_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;
    const delay = triggerAt.getTime() - Date.now();

    if (delay <= 0) {
      setImmediate(() => this.dispatcher.publish(event));
      return id;
    }

    const timerRef = setTimeout(() => {
      this.dispatcher.publish(event).catch(err => {
        console.error(`[EventScheduler] Scheduled event ${event.id} dispatch failed:`, err);
      });
      this.activeSchedules.delete(id);
    }, delay);

    this.activeSchedules.set(id, {
      id,
      event,
      type: 'deferred',
      triggerAt,
      timerRef
    });

    return id;
  }

  /**
   * Schedule recurring interval event
   */
  public scheduleRecurring(event: EnterpriseEvent, intervalMs: number): string {
    const id = `sched_rec_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;

    const timerRef = setInterval(() => {
      this.dispatcher.publish(event).catch(err => {
        console.error(`[EventScheduler] Recurring event ${event.id} dispatch failed:`, err);
      });
    }, intervalMs);

    this.activeSchedules.set(id, {
      id,
      event,
      type: 'recurring',
      intervalMs,
      timerRef
    });

    return id;
  }

  /**
   * Cancel scheduled item
   */
  public cancel(id: string): boolean {
    const task = this.activeSchedules.get(id);
    if (!task) return false;

    if (task.timerRef) {
      if (task.type === 'deferred') {
        clearTimeout(task.timerRef);
      } else {
        clearInterval(task.timerRef);
      }
    }

    this.activeSchedules.delete(id);
    return true;
  }

  /**
   * Clear all schedules
   */
  public clear(): void {
    for (const id of this.activeSchedules.keys()) {
      this.cancel(id);
    }
    this.activeSchedules.clear();
  }
}
