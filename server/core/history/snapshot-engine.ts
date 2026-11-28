/**
 * @file snapshot-engine.ts
 * @description Coordinates the capture, validation, and metadata enrichment of immutable EnterpriseState snapshots.
 */

import crypto from "crypto";
import { EnterpriseState, VersionedStateSnapshot, StateVersionMetadata } from "../state/enterprise-state";
import { EnterpriseStateManager } from "../state/enterprise-state-manager";
import { EnterpriseStateStore } from "../state/enterprise-state-store";
import { SnapshotStore } from "./snapshot-store";

export class SnapshotEngine {
  /**
   * Captures the current active EnterpriseState, wraps it in versioning metadata,
   * computes a cryptographic verification checksum, and commits it as an immutable snapshot.
   */
  public static createManualSnapshot(source: string, summary: string): VersionedStateSnapshot {
    const currentState = EnterpriseStateManager.getCurrentState();
    const timestamp = new Date().toISOString();
    
    // Calculate checksum
    const checksum = SnapshotEngine.calculateChecksum(currentState);
    const versionId = crypto.randomUUID ? crypto.randomUUID() : SnapshotEngine.generateFailsafeUuid();

    const versionMetadata: StateVersionMetadata = {
      stateVersion: versionId,
      timestamp,
      connectorSource: source,
      changeSummary: summary,
      checksum,
    };

    // Update timestamp on state itself to match snapshot
    currentState.timestamp = timestamp;
    currentState.stateId = versionId;

    const snapshot: VersionedStateSnapshot = {
      versionMetadata,
      state: currentState,
    };

    // Commit to the decentralized SnapshotStore
    SnapshotStore.getInstance().addSnapshot(snapshot);

    // Also commit to the core EnterpriseStateStore to maintain perfect backward-compatibility
    EnterpriseStateStore.getInstance().updateState(currentState, source, summary);

    return snapshot;
  }

  /**
   * Safe getter for retrieving the current snapshot interval settings.
   */
  public static getIntervalSettings(): { intervalMinutes: number } {
    return {
      intervalMinutes: SnapshotStore.getIntervalMinutes()
    };
  }

  /**
   * Configures the snapshot frequency.
   */
  public static configureInterval(mins: number): { success: boolean; intervalMinutes: number } {
    SnapshotStore.setIntervalMinutes(mins);
    return {
      success: true,
      intervalMinutes: SnapshotStore.getIntervalMinutes()
    };
  }

  /**
   * Calculates a SHA-256 hash checksum over the sorted serialization of the state object.
   */
  public static calculateChecksum(state: EnterpriseState): string {
    try {
      const serialized = JSON.stringify(state, Object.keys(state).sort());
      return crypto.createHash("sha256").update(serialized).digest("hex");
    } catch {
      // Simple fallback checksum
      let hash = 0;
      const str = JSON.stringify(state);
      for (let i = 0; i < str.length; i++) {
        hash = (hash << 5) - hash + str.charCodeAt(i);
        hash |= 0;
      }
      return "fs-" + String(Math.abs(hash));
    }
  }

  /**
   * Generates a unique version tag fallback.
   */
  private static generateFailsafeUuid(): string {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}
export default SnapshotEngine;
