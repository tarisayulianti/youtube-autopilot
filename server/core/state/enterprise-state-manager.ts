/**
 * @file enterprise-state-manager.ts
 * @description Coordinate active state retrieval, historical snap exploration, and rollbacks.
 */

import { EnterpriseState, VersionedStateSnapshot } from "./enterprise-state";
import { EnterpriseStateStore } from "./enterprise-state-store";
import { EnterpriseStateHistory } from "./enterprise-state-history";
import { EnterpriseStateDiff, StateDiffResult } from "./enterprise-state-diff";
import { EnterpriseStateWatchdog, StateWatchdogIncident } from "./enterprise-state-watchdog";

export class EnterpriseStateManager {
  private static store = EnterpriseStateStore.getInstance();

  /**
   * Fetches the read-only current state.
   */
  public static getCurrentState(): EnterpriseState {
    return this.store.getCurrentState();
  }

  /**
   * Retrieves full version history of the EnterpriseState.
   */
  public static getHistory(): VersionedStateSnapshot[] {
    return EnterpriseStateHistory.getHistory();
  }

  /**
   * Executes a transactional rollback back to a historical version.
   */
  public static rollbackTo(versionId: string): { success: boolean; error?: string; snapshot?: VersionedStateSnapshot } {
    return EnterpriseStateHistory.rollbackTo(versionId);
  }

  /**
   * Evaluates state diffs between two specific snapshots.
   */
  public static calculateDiff(before: EnterpriseState, after: EnterpriseState): StateDiffResult {
    return EnterpriseStateDiff.calculateDiff(before, after);
  }

  /**
   * Simulates a rollback path to show affected fields.
   */
  public static previewRollback(versionId: string): { success: boolean; error?: string; diff?: StateDiffResult } {
    return EnterpriseStateDiff.previewRollback(versionId);
  }

  /**
   * Returns active state incidents detected by the Watchdog.
   */
  public static getWatchdogIncidents(): StateWatchdogIncident[] {
    return EnterpriseStateWatchdog.getIncidents();
  }

  /**
   * Programmatic administrative reset of the state store back to baseline.
   */
  public static resetToBaseline(): void {
    this.store.resetToBaseline();
    EnterpriseStateWatchdog.clearIncidents();
  }
}
