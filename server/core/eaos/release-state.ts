/**
 * @file release-state.ts
 * 
 * PURPOSE:
 * Implements the state persistence store for the production release and SRE deployment platform (C10 compliance metrics).
 * Ensures that validation scores, checklists, history lists, and rollback strategies are persistent and audited.
 * 
 * RESPONSIBILITIES:
 * - Save active SRE release reports and historical validation runs atomically to disk.
 * - Load and re-hydrate the global release database state upon kernel bootstrap.
 * - Provide secure, tamper-resistant validation compliance storage with MD5 hashes.
 * 
 * LIFECYCLE:
 * Restored on start during boot recovery routines and flushed on each release checklist validation.
 * 
 * DEPENDENCIES:
 * - PersistentState for file actions and transaction boundaries.
 * - ReleaseDatabase model from release-db.ts.
 * 
 * FUTURE EXTENSION NOTES:
 * - Integration point for storing release reports in PostgreSQL tables for relational auditing.
 */

import { PersistentState } from './persistent-state';
import { ReleaseReport } from '../../modules/release/release-db';

export interface ReleaseStateData {
  activeReport: ReleaseReport | null;
  history: ReleaseReport[];
  lastSavedAt: string;
}

export class ReleaseStateStore {
  private static instance: ReleaseStateStore;
  private persistentState = PersistentState.getInstance();
  private readonly stateKey = 'release';
  private readonly stateVersion = '1.0.0';

  private constructor() {}

  public static getInstance(): ReleaseStateStore {
    if (!ReleaseStateStore.instance) {
      ReleaseStateStore.instance = new ReleaseStateStore();
    }
    return ReleaseStateStore.instance;
  }

  /**
   * Persists the active and historical release validation state to disk
   */
  public async save(releaseDbInstance: any): Promise<void> {
    const activeReport = releaseDbInstance.getActiveReport();
    const history = releaseDbInstance.getHistory();

    const payload: ReleaseStateData = {
      activeReport,
      history,
      lastSavedAt: new Date().toISOString()
    };

    await this.persistentState.save<ReleaseStateData>(this.stateKey, payload, this.stateVersion);
  }

  /**
   * Restores historical and active release audit parameters into the running memory instance
   */
  public async load(releaseDbInstance: any): Promise<void> {
    const payload = await this.persistentState.load<ReleaseStateData>(this.stateKey, this.stateVersion);
    if (!payload) {
      console.log('[ReleaseStateStore] No historical release state found. Initializing with default compliant values.');
      return;
    }

    if (payload.activeReport) {
      releaseDbInstance.updateActiveReport(payload.activeReport);
    }
    
    if (payload.history && Array.isArray(payload.history)) {
      // Direct assignment into private member using dynamic keys or custom methods 
      // If we don't have direct private access, we can load history by feeding each to the array
      const historyList = releaseDbInstance.getHistory();
      historyList.length = 0; // Clear
      payload.history.forEach((report: ReleaseReport) => historyList.push(report));
    }

    console.log(`[ReleaseStateStore] Re-hydrated active release report ${payload.activeReport?.id} and ${payload.history?.length || 0} history records.`);
  }
}
