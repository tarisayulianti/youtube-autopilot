/**
 * @file telemetry-dispatcher.ts
 * @description Centralized, topic-based Pub/Sub dispatcher for enterprise normalized telemetry.
 */

import { TelemetryEnvelope } from "../../connectors/core/telemetry-envelope";

export type TelemetryEventHandler = (envelope: TelemetryEnvelope) => void;

export interface TelemetrySubscription {
  id: string;
  topic: string; // e.g. "telemetry.all", "telemetry.video", "telemetry.financial", "telemetry.error", etc.
  handler: TelemetryEventHandler;
}

export class TelemetryDispatcher {
  private static subscriptions = new Map<string, TelemetrySubscription>();
  private static replayBuffer: TelemetryEnvelope[] = [];
  private static MAX_REPLAY_BUFFER_SIZE = 500; // Keep last 500 events

  /**
   * Subscribes to a specific telemetry topic.
   * Special topic '*' receives all published events.
   */
  public static subscribe(topic: string, handler: TelemetryEventHandler): string {
    const subId = `sub_${Math.floor(Math.random() * 1000000)}_${Date.now()}`;
    this.subscriptions.set(subId, {
      id: subId,
      topic,
      handler,
    });
    return subId;
  }

  /**
   * Unsubscribes an active subscriber by ID.
   */
  public static unsubscribe(subId: string): boolean {
    return this.subscriptions.delete(subId);
  }

  /**
   * Publishes an event to matching topic subscribers.
   */
  public static publish(topic: string, envelope: TelemetryEnvelope): void {
    // 1. Push to replay buffer (bounded)
    if (this.replayBuffer.length >= this.MAX_REPLAY_BUFFER_SIZE) {
      this.replayBuffer.shift(); // Evict oldest
    }
    this.replayBuffer.push(envelope);

    // 2. Dispatch to subscribers
    const normalizedTopic = topic.toLowerCase();
    for (const sub of this.subscriptions.values()) {
      const subTopic = sub.topic.toLowerCase();
      
      // Dispatch if topic matches exactly, or subscriber wants everything ('*'),
      // or using simple wildcard match (e.g. 'telemetry.*' matches 'telemetry.video')
      const isMatch = 
        subTopic === "*" || 
        subTopic === normalizedTopic ||
        (subTopic.endsWith(".*") && normalizedTopic.startsWith(subTopic.slice(0, -2)));

      if (isMatch) {
        try {
          sub.handler(envelope);
        } catch (err) {
          console.error(`Error in subscriber handler for sub ID ${sub.id}:`, err);
        }
      }
    }
  }

  /**
   * Broadcasts an event to ALL subscribers regardless of topic registration (topic '*').
   */
  public static broadcast(envelope: TelemetryEnvelope): void {
    this.publish("*", envelope);
  }

  /**
   * Returns a copy of the recent events stored in the in-memory replay ledger.
   */
  public static replay(count?: number): TelemetryEnvelope[] {
    const limit = count !== undefined ? Math.min(count, this.replayBuffer.length) : this.replayBuffer.length;
    // Return a shallow copy of the last `limit` elements
    return this.replayBuffer.slice(-limit).map(item => ({ ...item }));
  }

  /**
   * Returns a complete freeze snapshot copy of the currently cached replay buffer events.
   */
  public static snapshot(): TelemetryEnvelope[] {
    return this.replayBuffer.map(item => ({ ...item }));
  }

  /**
   * Utility to clear all dispatch state (useful for testing).
   */
  public static clearState(): void {
    this.subscriptions.clear();
    this.replayBuffer = [];
  }
}
