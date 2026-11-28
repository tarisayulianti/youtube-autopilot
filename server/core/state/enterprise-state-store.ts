/**
 * @file enterprise-state-store.ts
 * @description Manages the active in-memory EnterpriseState and historical snapshots with configurable retention.
 */

import crypto from "crypto";
import { EnterpriseState, VersionedStateSnapshot, StateVersionMetadata } from "./enterprise-state";
import { EnterpriseStateAdapter } from "../../connectors/normalization/enterprise-state-adapter";

export class EnterpriseStateStore {
  private static instance: EnterpriseStateStore | null = null;
  
  // Current active canonical EnterpriseState
  private currentState: EnterpriseState = EnterpriseStateAdapter.getBaseline();
  
  // Current schema version
  private currentVersion = "1.0.0";
  
  // Historical snapshot journal (bounded)
  private history: VersionedStateSnapshot[] = [];
  
  // Maximum historical states retained in-memory
  private maxHistoryRetention = 100;

  private constructor() {
    // Seed with baseline version
    this.saveSnapshot("system_baseline", "Initial system baseline seeding");
  }

  /**
   * Singleton accessor.
   */
  public static getInstance(): EnterpriseStateStore {
    if (!EnterpriseStateStore.instance) {
      EnterpriseStateStore.instance = new EnterpriseStateStore();
    }
    return EnterpriseStateStore.instance;
  }

  /**
   * Safe, read-only getter to fetch the current state.
   */
  public getCurrentState(): EnterpriseState {
    return JSON.parse(JSON.stringify(this.currentState)) as EnterpriseState;
  }

  /**
   * Updates the current EnterpriseState and appends a versioned snapshot to the history ledger.
   */
  public updateState(
    nextState: EnterpriseState, 
    connectorSource: string, 
    changeSummary: string
  ): VersionedStateSnapshot {
    this.currentState = JSON.parse(JSON.stringify(nextState));
    this.currentState.timestamp = new Date().toISOString();
    return this.saveSnapshot(connectorSource, changeSummary);
  }

  /**
   * Returns a copy of the historical ledger.
   */
  public getHistory(): VersionedStateSnapshot[] {
    return this.history.map(snap => JSON.parse(JSON.stringify(snap)));
  }

  /**
   * Calculates a SHA-256 hash checksum over the stringified state object.
   */
  public calculateChecksum(state: EnterpriseState): string {
    try {
      const serialized = JSON.stringify(state, Object.keys(state).sort());
      return crypto.createHash("sha256").update(serialized).digest("hex");
    } catch {
      // Fallback simple checksum
      let hash = 0;
      const str = JSON.stringify(state);
      for (let i = 0; i < str.length; i++) {
        hash = (hash << 5) - hash + str.charCodeAt(i);
        hash |= 0;
      }
      return String(hash);
    }
  }

  /**
   * Resets the store back to baseline.
   */
  public resetToBaseline(): void {
    this.currentState = EnterpriseStateAdapter.getBaseline();
    this.history = [];
    this.saveSnapshot("system_reset", "Manual administrative state reset completed");
  }

  /**
   * Configures the maximum history retention capacity.
   */
  public setMaxHistoryRetention(limit: number): void {
    if (limit > 0) {
      this.maxHistoryRetention = limit;
      this.trimHistory();
    }
  }

  /**
   * Internal routine to commit the active state to the immutable snapshot ledger.
   */
  private saveSnapshot(connectorSource: string, changeSummary: string): VersionedStateSnapshot {
    const checksum = this.calculateChecksum(this.currentState);
    const uuid = crypto.randomUUID ? crypto.randomUUID() : this.generateFailsafeUuid();
    
    const versionMetadata: StateVersionMetadata = {
      stateVersion: uuid,
      timestamp: this.currentState.timestamp || new Date().toISOString(),
      connectorSource,
      changeSummary,
      checksum,
    };

    const snapshot: VersionedStateSnapshot = {
      versionMetadata,
      state: JSON.parse(JSON.stringify(this.currentState)),
    };

    this.history.unshift(snapshot); // Store newest first
    this.trimHistory();
    
    return snapshot;
  }

  /**
   * Trim history list if retention count is exceeded.
   */
  private trimHistory(): void {
    if (this.history.length > this.maxHistoryRetention) {
      this.history = this.history.slice(0, this.maxHistoryRetention);
    }
  }

  /**
   * Fallback UUID generator.
   */
  private generateFailsafeUuid(): string {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}
