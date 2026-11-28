/**
 * @file enterprise-state-sync.ts
 * @description Synchronization Engine implementing atomic merges, transition validation, diff logging, and subscriber notification.
 */

import { EnterpriseState, VersionedStateSnapshot } from "./enterprise-state";
import { EnterpriseStateStore } from "./enterprise-state-store";
import { EnterpriseStateValidator } from "./enterprise-state-validator";
import { EnterpriseStateDiff, StateDiffResult } from "./enterprise-state-diff";
import { EnterpriseStateWatchdog } from "./enterprise-state-watchdog";
import { EnterpriseStateAdapter } from "../../connectors/normalization/enterprise-state-adapter";
import { StandardNormalizedEntity } from "../../connectors/normalization/entity-mapper";

export type StateSyncSubscriber = (snapshot: VersionedStateSnapshot, diff: StateDiffResult) => void;

export class EnterpriseStateSync {
  private static store = EnterpriseStateStore.getInstance();
  private static subscribers = new Map<string, StateSyncSubscriber>();

  /**
   * Subscribes a listener to successful state synchronization updates.
   */
  public static subscribe(handler: StateSyncSubscriber): string {
    const subId = `sub_state_${Math.floor(Math.random() * 1000000)}_${Date.now()}`;
    this.subscribers.set(subId, handler);
    return subId;
  }

  /**
   * Unsubscribes a listener.
   */
  public static unsubscribe(subId: string): boolean {
    return this.subscribers.delete(subId);
  }

  /**
   * Safe, transactional state merger. Merges the incoming entity updates,
   * validates the transition, checks watchdog boundaries, and stores the state snapshot atomically.
   */
  public static syncEntities(
    entities: StandardNormalizedEntity[],
    connectorSource: string,
    changeSummary: string
  ): VersionedStateSnapshot {
    const current = this.store.getCurrentState();
    
    // 1. Compute Proposed State (State Merge)
    const proposed = EnterpriseStateAdapter.merge(current, entities);
    const updateTimestamp = proposed.timestamp || new Date().toISOString();

    // 2. Validate Transition
    const validationResult = EnterpriseStateValidator.validateTransition(current, proposed, updateTimestamp);

    // 3. Evaluate Watchdog Conditions (Anomalies, drift, loop storms, health degradation)
    EnterpriseStateWatchdog.evaluate(current, proposed, validationResult);

    if (!validationResult.isValid) {
      throw new Error(`Enterprise State Synchronization failed validation: ${validationResult.errors.join("; ")}`);
    }

    // 4. Calculate Difference
    const diff = EnterpriseStateDiff.calculateDiff(current, proposed);

    // 5. Atomic Update Store & Version History
    const snapshot = this.store.updateState(proposed, connectorSource, changeSummary);

    // 6. Notify Subscribers & Dispatch Event
    this.dispatchNotification(snapshot, diff);

    return snapshot;
  }

  /**
   * Dispatches updates to registered subscribers.
   */
  private static dispatchNotification(snapshot: VersionedStateSnapshot, diff: StateDiffResult): void {
    for (const [subId, handler] of this.subscribers.entries()) {
      try {
        handler(snapshot, diff);
      } catch (err) {
        console.error(`Error in state synchronization subscriber "${subId}":`, err);
      }
    }
  }

  /**
   * Clears active subscribers and resets the sync loop.
   */
  public static resetSync(): void {
    this.subscribers.clear();
    this.store.resetToBaseline();
  }
}
