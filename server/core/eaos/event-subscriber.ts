/**
 * @file event-subscriber.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Event Subscriber Manager.
 * Handles subscription registrations, wildcard matching, pausing/resuming, and subscription priority management.
 *
 * @architecture Enterprise Messaging Foundation
 * @cohesion High - Dedicated to managing subscription states and matching rules.
 * @coupling Low - Zero dependencies on transport layer.
 *
 * Purpose:
 *   Provides registration, filtering, and lifecycle controls for all event consumers in the EAOS ecosystem.
 *
 * Responsibilities:
 *   - Register and deregister subscribers.
 *   - Enable runtime pause and resume of subscription pipelines.
 *   - Support priority order of delivery.
 *   - Support wildcard topic matching (e.g. "runtime.*", "agent.*", "*").
 *
 * Dependencies:
 *   - event-contract.ts
 *
 * Lifecycle:
 *   - Managed as part of the Kernel DI system.
 *
 * Integration Notes:
 *   - Subscribers supply a handler callback accepting an EnterpriseEvent.
 *
 * Future Extension Notes:
 *   - Can easily plug into AMQP topic bindings or Redis channel subscriptions.
 */

import { EnterpriseEvent } from './event-contract';

export type EventSubscriptionHandler = (event: EnterpriseEvent) => void | Promise<void>;

export interface Subscription {
  id: string;
  topicPattern: string;
  handler: EventSubscriptionHandler;
  priority: number; // Higher numbers run first
  status: 'active' | 'paused';
  sourceFilter?: string;
  targetFilter?: string;
}

export class EventSubscriberManager {
  private static instance: EventSubscriberManager;
  private subscriptions: Map<string, Subscription> = new Map();

  constructor() {}

  public static getInstance(): EventSubscriberManager {
    if (!EventSubscriberManager.instance) {
      EventSubscriberManager.instance = new EventSubscriberManager();
    }
    return EventSubscriberManager.instance;
  }

  /**
   * Register a new subscriber
   */
  public register(
    topicPattern: string,
    handler: EventSubscriptionHandler,
    options?: {
      priority?: number;
      sourceFilter?: string;
      targetFilter?: string;
    }
  ): string {
    const id = `sub_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;
    const subscription: Subscription = {
      id,
      topicPattern,
      handler,
      priority: options?.priority ?? 0,
      status: 'active',
      sourceFilter: options?.sourceFilter,
      targetFilter: options?.targetFilter,
    };
    this.subscriptions.set(id, subscription);
    return id;
  }

  /**
   * Remove a subscriber
   */
  public remove(id: string): boolean {
    return this.subscriptions.delete(id);
  }

  /**
   * Pause a subscription
   */
  public pause(id: string): boolean {
    const sub = this.subscriptions.get(id);
    if (sub) {
      sub.status = 'paused';
      return true;
    }
    return false;
  }

  /**
   * Resume a subscription
   */
  public resume(id: string): boolean {
    const sub = this.subscriptions.get(id);
    if (sub) {
      sub.status = 'active';
      return true;
    }
    return false;
  }

  /**
   * Retrieve all matching active subscriptions for a given event
   */
  public getMatchedSubscriptions(event: EnterpriseEvent): Subscription[] {
    const matched: Subscription[] = [];
    for (const sub of this.subscriptions.values()) {
      if (sub.status !== 'active') {
        continue;
      }

      // Wildcard and absolute topic matching
      if (this.matchesPattern(event.type, sub.topicPattern)) {
        // Source filtering
        if (sub.sourceFilter && sub.sourceFilter !== event.source) {
          continue;
        }
        // Target filtering
        if (sub.targetFilter && sub.targetFilter !== '*' && sub.targetFilter !== event.target && event.target !== '*') {
          continue;
        }
        matched.push(sub);
      }
    }

    // Sort by priority descending
    return matched.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Helper pattern matching.
   * Supports exact, wildcard "*" (matches anything), and suffix/prefix wildcards like "runtime.*"
   */
  private matchesPattern(topic: string, pattern: string): boolean {
    if (pattern === '*') {
      return true;
    }
    if (pattern === topic) {
      return true;
    }
    // Simple wildcard translation: "agent.*" -> regex /^agent\.[^.]+$/ or suffix matching
    // Let's turn pattern into regex
    const regexPattern = '^' + pattern
      .replace(/\./g, '\\.')
      .replace(/\*/g, '.*') + '$';
    const regex = new RegExp(regexPattern);
    return regex.test(topic);
  }

  /**
   * Clear all subscriptions
   */
  public clear(): void {
    this.subscriptions.clear();
  }
}
