/**
 * @file history-orchestrator.ts
 * @description Coordinates and compiles payloads for history-related intelligence queries, forecasts, deltas, and audit checks.
 */

import { SnapshotStore } from "./snapshot-store";
import { TimelineEngine, TimeHorizon } from "./timeline-engine";
import { DeltaEngine, DetailedDeltaReport } from "./delta-engine";
import { ForecastEngine, ForecastResult } from "./forecast-engine";
import { HistoricalWatchdog, WatchdogAuditSummary } from "./historical-watchdog";
import { VersionedStateSnapshot } from "../state/enterprise-state";

export interface MasterHistoryReport {
  timestamp: string;
  totalSnapshots: number;
  watchdog: WatchdogAuditSummary;
  deltas: {
    today: DetailedDeltaReport;
    sevenDays: DetailedDeltaReport;
    thirtyDays: DetailedDeltaReport;
  };
  forecasts: {
    mrrLR: ForecastResult;
    mrrES: ForecastResult;
    mrrMA: ForecastResult;
    healthLR: ForecastResult;
  };
}

export class HistoryOrchestrator {
  /**
   * Compiles the comprehensive master historical report.
   */
  public static compileMasterReport(): MasterHistoryReport {
    const snapshots = SnapshotStore.getInstance().getAllSnapshots();
    const watchdog = HistoricalWatchdog.runAudit();

    // Compute deltas across standard operational boundaries
    const todayDelta = DeltaEngine.calculateHorizonDelta("TODAY");
    const sevenDaysDelta = DeltaEngine.calculateHorizonDelta("LAST_7_DAYS");
    const thirtyDaysDelta = DeltaEngine.calculateHorizonDelta("LAST_30_DAYS");

    // Compute multiple deterministic forecasts for core business parameters
    const mrrLR = ForecastEngine.forecastMetric("finance.revenue.monthlyRecurringRevenueMRR", "Monthly Recurring Revenue", "LINEAR_REGRESSION", 30);
    const mrrES = ForecastEngine.forecastMetric("finance.revenue.monthlyRecurringRevenueMRR", "Monthly Recurring Revenue", "EXPONENTIAL_SMOOTHING", 30);
    const mrrMA = ForecastEngine.forecastMetric("finance.revenue.monthlyRecurringRevenueMRR", "Monthly Recurring Revenue", "MOVING_AVERAGE", 30);
    const healthLR = ForecastEngine.forecastMetric("globalHealthScore", "Global Health Score", "LINEAR_REGRESSION", 30);

    return {
      timestamp: new Date().toISOString(),
      totalSnapshots: snapshots.length,
      watchdog,
      deltas: {
        today: todayDelta,
        sevenDays: sevenDaysDelta,
        thirtyDays: thirtyDaysDelta
      },
      forecasts: {
        mrrLR,
        mrrES,
        mrrMA,
        healthLR
      }
    };
  }

  /**
   * Retrieves full immutable snapshot history.
   */
  public static getSnapshots(): VersionedStateSnapshot[] {
    return SnapshotStore.getInstance().getAllSnapshots();
  }

  /**
   * Retrieves snapshots within a specific time horizon.
   */
  public static getTimeline(horizon: TimeHorizon): VersionedStateSnapshot[] {
    return TimelineEngine.getSnapshotsInHorizon(horizon);
  }

  /**
   * Computes comparative delta metrics for a specific time horizon.
   */
  public static getDelta(horizon: TimeHorizon): DetailedDeltaReport {
    return DeltaEngine.calculateHorizonDelta(horizon);
  }

  /**
   * Generates deterministic forecasts for specific metric parameters.
   */
  public static getForecast(
    metricKey: string,
    displayName: string,
    method: "MOVING_AVERAGE" | "LINEAR_REGRESSION" | "EXPONENTIAL_SMOOTHING",
    projectionDays = 30
  ): ForecastResult {
    return ForecastEngine.forecastMetric(metricKey, displayName, method, projectionDays);
  }

  /**
   * Performs an automated security and integrity audit over the state history.
   */
  public static getWatchdog(): WatchdogAuditSummary {
    return HistoricalWatchdog.runAudit();
  }
}
export default HistoryOrchestrator;
