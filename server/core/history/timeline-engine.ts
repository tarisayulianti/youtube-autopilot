/**
 * @file timeline-engine.ts
 * @description Buckets, filters, and identifies reference state snapshots matching specific corporate horizons.
 */

import { VersionedStateSnapshot } from "../state/enterprise-state";
import { SnapshotStore } from "./snapshot-store";

export type TimeHorizon = "TODAY" | "YESTERDAY" | "LAST_7_DAYS" | "LAST_30_DAYS" | "LAST_QUARTER" | "LAST_YEAR";

export class TimelineEngine {
  /**
   * Filters the master snapshot list to only include snapshots within a specific chronological horizon.
   */
  public static getSnapshotsInHorizon(horizon: TimeHorizon): VersionedStateSnapshot[] {
    const snapshots = SnapshotStore.getInstance().getAllSnapshots();
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return snapshots.filter(snap => {
      const snapDate = new Date(snap.versionMetadata.timestamp);
      
      switch (horizon) {
        case "TODAY":
          return snapDate >= startOfToday;
        case "YESTERDAY": {
          const yesterdayStart = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
          return snapDate >= yesterdayStart && snapDate < startOfToday;
        }
        case "LAST_7_DAYS": {
          const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return snapDate >= sevenDaysAgo;
        }
        case "LAST_30_DAYS": {
          const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          return snapDate >= thirtyDaysAgo;
        }
        case "LAST_QUARTER": {
          const quarterAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          return snapDate >= quarterAgo;
        }
        case "LAST_YEAR": {
          const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          return snapDate >= yearAgo;
        }
        default:
          return true;
      }
    });
  }

  /**
   * Identifies the single snapshot closest to the start boundary of the requested time horizon.
   * This is used as the comparative reference for delta/differential analysis.
   */
  public static getReferenceSnapshot(horizon: TimeHorizon): VersionedStateSnapshot | null {
    const snapshots = SnapshotStore.getInstance().getAllSnapshots();
    if (snapshots.length === 0) return null;

    const now = new Date();
    let targetTimeMs = now.getTime();

    switch (horizon) {
      case "TODAY":
        // Today's comparison reference is the start of today
        targetTimeMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        break;
      case "YESTERDAY":
        // Compare to exactly 24 hours ago
        targetTimeMs = now.getTime() - 24 * 60 * 60 * 1000;
        break;
      case "LAST_7_DAYS":
        targetTimeMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;
        break;
      case "LAST_30_DAYS":
        targetTimeMs = now.getTime() - 30 * 24 * 60 * 60 * 1000;
        break;
      case "LAST_QUARTER":
        targetTimeMs = now.getTime() - 90 * 24 * 60 * 60 * 1000;
        break;
      case "LAST_YEAR":
        targetTimeMs = now.getTime() - 365 * 24 * 60 * 60 * 1000;
        break;
    }

    // Find snapshot that has the minimum temporal distance to targetTimeMs
    let closestSnap: VersionedStateSnapshot | null = null;
    let minDistance = Infinity;

    for (const snap of snapshots) {
      const snapTimeMs = new Date(snap.versionMetadata.timestamp).getTime();
      const distance = Math.abs(snapTimeMs - targetTimeMs);
      if (distance < minDistance) {
        minDistance = distance;
        closestSnap = snap;
      }
    }

    return closestSnap;
  }
}
export default TimelineEngine;
