/**
 * @file event-replay.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Event Replay Engine.
 * Supports re-streaming of historical log events to rebuild states, debug, or restore runtimes, agents, queues, and releases.
 *
 * @architecture Enterprise Messaging Foundation
 * @cohesion High - Dedicated to reading and streaming historical event logs.
 * @coupling Low - Interfaces with EventStore and EventDispatcher.
 *
 * Purpose:
 *   Allows any subsystem of the Company Brain to completely rebuild its state by playing back historical events.
 *
 * Responsibilities:
 *   - Replay filtered logs sequentially.
 *   - Support domain-specific replays: Runtime, Agent, Queue, Release, Recovery, Kernel.
 *   - Support time-scaled playback (simulation speeds).
 *
 * Dependencies:
 *   - event-contract.ts
 *   - event-store.ts
 *   - event-dispatcher.ts
 *
 * Lifecycle:
 *   - Invoked dynamically on-demand during recovery or state auditing.
 *
 * Integration Notes:
 *   - Can bypass persistent queue locks during replay simulation.
 *
 * Future Extension Notes:
 *   - Replay offset markers to resume from a specific checkpoint snapshot.
 */

import { EnterpriseEvent } from './event-contract';
import { EventStore, EventFilter } from './event-store';
import { EventDispatcher } from './event-dispatcher';

export class EventReplayEngine {
  private static instance: EventReplayEngine;
  private eventStore: EventStore;
  private eventDispatcher: EventDispatcher;

  constructor(
    eventStore: EventStore = EventStore.getInstance(),
    eventDispatcher: EventDispatcher = EventDispatcher.getInstance()
  ) {
    this.eventStore = eventStore;
    this.eventDispatcher = eventDispatcher;
  }

  public static getInstance(): EventReplayEngine {
    if (!EventReplayEngine.instance) {
      EventReplayEngine.instance = new EventReplayEngine();
    }
    return EventReplayEngine.instance;
  }

  /**
   * Replays a stream of events matching filter
   */
  public async replay(filter?: EventFilter, options?: { speedFactor?: number }): Promise<number> {
    const events = await this.eventStore.query(filter);
    if (events.length === 0) {
      return 0;
    }

    // Sort events by timestamp ascending
    events.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    const speed = options?.speedFactor ?? 0; // 0 means as fast as possible

    if (speed === 0) {
      for (const event of events) {
        // Publish through dispatcher
        await this.eventDispatcher.publish(event);
      }
    } else {
      // Temporal replay simulation
      for (let i = 0; i < events.length; i++) {
        const event = events[i];
        await this.eventDispatcher.publish(event);

        if (i < events.length - 1) {
          const nextEvent = events[i + 1];
          const delay = (nextEvent.timestamp.getTime() - event.timestamp.getTime()) / speed;
          if (delay > 0) {
            await new Promise(resolve => setTimeout(resolve, Math.min(delay, 5000))); // Cap delay at 5s to avoid hangs
          }
        }
      }
    }

    return events.length;
  }

  /**
   * Domain-specific replay wrappers
   */
  public async replayRuntimes(): Promise<number> {
    return this.replay({ type: 'runtime.*' });
  }

  public async replayAgents(): Promise<number> {
    return this.replay({ type: 'agent.*' });
  }

  public async replayQueues(): Promise<number> {
    return this.replay({ type: 'queue.*' });
  }

  public async replayReleases(): Promise<number> {
    return this.replay({ type: 'release.*' });
  }

  public async replayCompanyBrain(): Promise<number> {
    return this.replay({ type: 'company_brain.*' });
  }

  public async replayRecovery(): Promise<number> {
    return this.replay({ type: 'recovery.*' });
  }
}
