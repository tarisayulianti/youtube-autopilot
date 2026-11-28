/**
 * @file enterprise-state-diff.ts
 * @description Generates rich, auditable state delta diff structures for tracking change histories.
 */

import { EnterpriseState } from "./enterprise-state";
import { EnterpriseStateStore } from "./enterprise-state-store";

export interface DiffMetric {
  path: string;
  before: any;
  after: any;
}

export interface DeltaMetric {
  path: string;
  before: number;
  after: number;
  delta: number;
}

export interface StateDiffResult {
  added: string[];
  updated: DiffMetric[];
  removed: string[];
  deltaMetrics: DeltaMetric[];
  // Null bila salah satu sisi belum terukur — null bukan 0, jadi selisih
  // dari/ke "belum ada data" tidak boleh tampil sebagai angka.
  globalHealthChange: number | null;
  timestamp: string;
}

export class EnterpriseStateDiff {
  /**
   * Performs recursive comparative analysis across two EnterpriseState snapshots.
   */
  public static calculateDiff(before: EnterpriseState, after: EnterpriseState): StateDiffResult {
    const added: string[] = [];
    const updated: DiffMetric[] = [];
    const removed: string[] = [];
    const deltaMetrics: DeltaMetric[] = [];

    const beforeObj = before || {};
    const afterObj = after || {};

    this.deepCompare(beforeObj, afterObj, "state", added, updated, removed, deltaMetrics);

    const globalHealthChange =
      after?.globalHealthScore != null && before?.globalHealthScore != null
        ? parseFloat((after.globalHealthScore - before.globalHealthScore).toFixed(2))
        : null;

    return {
      added,
      updated,
      removed,
      deltaMetrics,
      globalHealthChange,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Recursively crawls nested object trees to generate comparative deltas.
   */
  private static deepCompare(
    beforeVal: any, 
    afterVal: any, 
    currentPath: string,
    added: string[],
    updated: DiffMetric[],
    removed: string[],
    deltaMetrics: DeltaMetric[]
  ): void {
    // Avoid checking complex arrays or system variables that change every time (e.g., timestamps, UUIDs)
    if (currentPath.endsWith(".timestamp") || currentPath.endsWith(".stateId") || currentPath.endsWith(".compiledAt")) {
      return;
    }

    if (beforeVal === undefined && afterVal !== undefined) {
      added.push(currentPath);
      return;
    }

    if (beforeVal !== undefined && afterVal === undefined) {
      removed.push(currentPath);
      return;
    }

    // Handle primitive types
    if (typeof beforeVal !== "object" || beforeVal === null || typeof afterVal !== "object" || afterVal === null) {
      if (beforeVal !== afterVal) {
        updated.push({
          path: currentPath,
          before: beforeVal,
          after: afterVal,
        });

        if (typeof beforeVal === "number" && typeof afterVal === "number") {
          deltaMetrics.push({
            path: currentPath,
            before: beforeVal,
            after: afterVal,
            delta: parseFloat((afterVal - beforeVal).toFixed(4)),
          });
        }
      }
      return;
    }

    // Compare nested objects keys
    const allKeys = new Set([...Object.keys(beforeVal), ...Object.keys(afterVal)]);
    
    // Ignore metadata list metrics that rotate
    if (currentPath.endsWith(".risks") || currentPath.endsWith(".opportunities") || currentPath.endsWith(".aiInsights")) {
      // Just check lengths as simplified metrics
      const bLen = Array.isArray(beforeVal) ? beforeVal.length : 0;
      const aLen = Array.isArray(afterVal) ? afterVal.length : 0;
      if (bLen !== aLen) {
        updated.push({ path: `${currentPath}.length`, before: bLen, after: aLen });
        deltaMetrics.push({ path: `${currentPath}.length`, before: bLen, after: aLen, delta: aLen - bLen });
      }
      return;
    }

    for (const key of allKeys) {
      this.deepCompare(
        beforeVal[key], 
        afterVal[key], 
        `${currentPath}.${key}`, 
        added, 
        updated, 
        removed, 
        deltaMetrics
      );
    }
  }

  /**
   * Generates a read-only rollback simulation preview diff comparing the current state
   * to a historical snapshot identified by version metadata.
   */
  public static previewRollback(versionId: string): { success: boolean; error?: string; diff?: StateDiffResult } {
    const store = EnterpriseStateStore.getInstance();
    const current = store.getCurrentState();
    
    const history = store.getHistory();
    const targetSnapshot = history.find(snap => snap.versionMetadata.stateVersion === versionId);

    if (!targetSnapshot) {
      return {
        success: false,
        error: `Historical version snapshot with ID "${versionId}" could not be located in stored logs.`,
      };
    }

    // rollback diff compares what happens to current state if we apply the old state
    const diff = this.calculateDiff(current, targetSnapshot.state);
    return {
      success: true,
      diff,
    };
  }
}
