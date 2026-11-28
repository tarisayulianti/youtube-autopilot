/**
 * @file enterprise-state-history.ts
 * @description Serves as the historical archive manager, enabling audits and version rollback transactions.
 */

import { VersionedStateSnapshot } from "./enterprise-state";
import { EnterpriseStateStore } from "./enterprise-state-store";

export class EnterpriseStateHistory {
  private static store = EnterpriseStateStore.getInstance();

  /**
   * Retrieves the historical state snapshot ledger.
   */
  public static getHistory(): VersionedStateSnapshot[] {
    return this.store.getHistory();
  }

  /**
   * Performs an immutable rollback operation. Re-commits an ancient state snapshot as a brand-new
   * state version to preserve chronological linearity (rather than deleting forward states).
   */
  public static rollbackTo(versionId: string): { success: boolean; error?: string; snapshot?: VersionedStateSnapshot } {
    const history = this.store.getHistory();
    const targetSnapshot = history.find(snap => snap.versionMetadata.stateVersion === versionId);

    if (!targetSnapshot) {
      return {
        success: false,
        error: `Failed to rollback: historical snapshot with version ID "${versionId}" not found.`,
      };
    }

    try {
      const rolledState = JSON.parse(JSON.stringify(targetSnapshot.state));
      // Re-applyrolled state as the new current active state with custom audit message
      const snapshot = this.store.updateState(
        rolledState,
        "rollback_manager",
        `Immutable state rollback back to historical version tag: ${versionId}`
      );

      return {
        success: true,
        snapshot,
      };
    } catch (err: any) {
      return {
        success: false,
        error: `System rollback crash: ${err.message}`,
      };
    }
  }

  /**
   * Returns a specific version snapshot.
   */
  public static getSnapshot(versionId: string): VersionedStateSnapshot | null {
    const history = this.store.getHistory();
    const found = history.find(snap => snap.versionMetadata.stateVersion === versionId);
    return found ? JSON.parse(JSON.stringify(found)) : null;
  }
}
