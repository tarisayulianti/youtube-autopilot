/**
 * @file delta-engine.ts
 * @description Analyzes differences between EnterpriseState snapshots to compute deltas, percentage changes, trends, and velocity.
 */

import { EnterpriseState } from "../state/enterprise-state";
import { TimelineEngine, TimeHorizon } from "./timeline-engine";
import { EnterpriseStateManager } from "../state/enterprise-state-manager";

export interface MetricDelta {
  key: string;
  displayName: string;
  // Null = salah satu sisi belum terukur: delta TIDAK dapat dihitung.
  // Dulu `|| 0` memalsukan 0 sehingga null -> terukur tampil sebagai
  // lonjakan/penurunan fiktif (mis. MRR "naik" dari 0).
  // direction juga null bila tak terukur — "FLAT" berarti "tidak ada
  // perubahan teramati" (perbandingan nyata), bukan "tidak ada data".
  beforeValue: number | null;
  afterValue: number | null;
  absoluteChange: number | null;
  percentageChange: number | null; // 0-100 scale
  direction: "UPWARD" | "DOWNWARD" | "FLAT" | null;
  velocityPerDay: number | null; // rate of change normalized to a 24h day
}

export interface SchemaStructuralDelta {
  addedPaths: string[];
  removedPaths: string[];
  changedPaths: { path: string; before: any; after: any }[];
}

export interface DetailedDeltaReport {
  horizon: TimeHorizon;
  timestampBefore: string;
  timestampAfter: string;
  timeDifferenceDays: number;
  kpiDeltas: MetricDelta[];
  structuralDelta: SchemaStructuralDelta;
}

export class DeltaEngine {
  /**
   * Compiles a detailed delta report comparing the reference snapshot of a horizon to the current active state.
   */
  public static calculateHorizonDelta(horizon: TimeHorizon): DetailedDeltaReport {
    const currentState = EnterpriseStateManager.getCurrentState();
    const referenceSnapshot = TimelineEngine.getReferenceSnapshot(horizon);

    // Fallback: If no reference exists, use current state as baseline self-comparison
    const beforeState = referenceSnapshot ? referenceSnapshot.state : currentState;

    return DeltaEngine.computeDelta(beforeState, currentState, horizon);
  }

  /**
   * Computes mathematical and structural deltas between two specific state instances.
   */
  public static computeDelta(before: EnterpriseState, after: EnterpriseState, horizon: TimeHorizon): DetailedDeltaReport {
    const timeBefore = new Date(before.timestamp || Date.now()).getTime();
    const timeAfter = new Date(after.timestamp || Date.now()).getTime();
    
    // Minimum 1 hour to prevent division by zero in velocity calculations
    const timeDiffMs = Math.max(3600000, timeAfter - timeBefore);
    const timeDiffDays = timeDiffMs / (24 * 60 * 60 * 1000);

    // Track standard KPIs — raw values stay `number | null`; no `|| 0`
    // coercion: an unmeasured side must not become a fake 0 baseline.
    const kpisToTrack: { key: string; name: string; before: number | null; after: number | null }[] = [
      {
        key: "globalHealthScore",
        name: "Global Health Score",
        before: before.globalHealthScore ?? null,
        after: after.globalHealthScore ?? null,
      },
      {
        key: "finance.revenue.monthlyRecurringRevenueMRR",
        name: "Monthly Recurring Revenue",
        before: before.finance?.revenue?.monthlyRecurringRevenueMRR ?? null,
        after: after.finance?.revenue?.monthlyRecurringRevenueMRR ?? null,
      },
      {
        key: "finance.profitability.grossMarginPercent",
        name: "Gross Margin",
        before: before.finance?.profitability?.grossMarginPercent ?? null,
        after: after.finance?.profitability?.grossMarginPercent ?? null,
      },
      {
        key: "finance.profitability.runwayMonths",
        name: "Cash Runway",
        before: before.finance?.profitability?.runwayMonths ?? null,
        after: after.finance?.profitability?.runwayMonths ?? null,
      },
      {
        key: "marketing.channels.youtubeSubscriberCount",
        name: "YouTube Subscribers",
        before: before.marketing?.channels?.youtubeSubscriberCount ?? null,
        after: after.marketing?.channels?.youtubeSubscriberCount ?? null,
      },
      {
        key: "marketing.channels.youtubeTotalViews30d",
        name: "YouTube 30d Video Views",
        before: before.marketing?.channels?.youtubeTotalViews30d ?? null,
        after: after.marketing?.channels?.youtubeTotalViews30d ?? null,
      },
      {
        key: "infrastructure.availability.overallSystemUptimePercent",
        name: "System Uptime SLA",
        before: before.infrastructure?.availability?.overallSystemUptimePercent ?? null,
        after: after.infrastructure?.availability?.overallSystemUptimePercent ?? null,
      },
      {
        key: "product.engagement.dailyActiveUsersDAU",
        name: "Product DAU",
        before: before.product?.engagement?.dailyActiveUsersDAU ?? null,
        after: after.product?.engagement?.dailyActiveUsersDAU ?? null,
      }
    ];

    const kpiDeltas: MetricDelta[] = kpisToTrack.map(kpi => {
      // No comparable delta when either side is unmeasured.
      if (kpi.before == null || kpi.after == null) {
        return {
          key: kpi.key,
          displayName: kpi.name,
          beforeValue: kpi.before,
          afterValue: kpi.after,
          absoluteChange: null,
          percentageChange: null,
          direction: null,
          velocityPerDay: null,
        };
      }
      const absChange = kpi.after - kpi.before;
      const pctChange = kpi.before !== 0 ? (absChange / kpi.before) * 100 : 0;
      const velocity = absChange / timeDiffDays;

      let direction: "UPWARD" | "DOWNWARD" | "FLAT" = "FLAT";
      if (absChange > 0.0001) direction = "UPWARD";
      else if (absChange < -0.0001) direction = "DOWNWARD";

      return {
        key: kpi.key,
        displayName: kpi.name,
        beforeValue: kpi.before,
        afterValue: kpi.after,
        absoluteChange: parseFloat(absChange.toFixed(3)),
        percentageChange: parseFloat(pctChange.toFixed(2)),
        direction,
        velocityPerDay: parseFloat(velocity.toFixed(3))
      };
    });

    // Run structural comparison to find added, removed, or changed properties (useful for integration states like GoogleWorkspace)
    const structuralDelta = DeltaEngine.compareStructure(before, after);

    return {
      horizon,
      timestampBefore: before.timestamp,
      timestampAfter: after.timestamp,
      timeDifferenceDays: parseFloat(timeDiffDays.toFixed(2)),
      kpiDeltas,
      structuralDelta,
    };
  }

  /**
   * Safe recursive object comparator to map structural schema additions, removals, and value shifts.
   */
  private static compareStructure(objA: any, objB: any, prefix = ""): SchemaStructuralDelta {
    const addedPaths: string[] = [];
    const removedPaths: string[] = [];
    const changedPaths: { path: string; before: any; after: any }[] = [];

    function traverse(a: any, b: any, currentPath: string) {
      if (a === null || a === undefined || b === null || b === undefined) {
        return;
      }

      // Check for keys in B not present in A (Additions)
      for (const key in b) {
        const fullPath = currentPath ? `${currentPath}.${key}` : key;
        
        // Exclude system metrics that change constantly (like timestamp or stateId)
        if (fullPath === "timestamp" || fullPath === "stateId" || fullPath.includes("compiledAt")) {
          continue;
        }

        if (!(key in a)) {
          addedPaths.push(fullPath);
        } else if (typeof b[key] === "object" && b[key] !== null && typeof a[key] === "object" && a[key] !== null) {
          traverse(a[key], b[key], fullPath);
        } else if (a[key] !== b[key]) {
          changedPaths.push({
            path: fullPath,
            before: a[key],
            after: b[key]
          });
        }
      }

      // Check for keys in A not present in B (Removals)
      for (const key in a) {
        const fullPath = currentPath ? `${currentPath}.${key}` : key;
        if (!(key in b)) {
          removedPaths.push(fullPath);
        }
      }
    }

    traverse(objA, objB, prefix);

    return {
      addedPaths: addedPaths.slice(0, 15), // cap for display bounds
      removedPaths: removedPaths.slice(0, 15),
      changedPaths: changedPaths.slice(0, 20)
    };
  }
}
export default DeltaEngine;
