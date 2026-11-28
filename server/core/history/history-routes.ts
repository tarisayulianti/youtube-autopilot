/**
 * @file history-routes.ts
 * @description Express Router declaring clean REST endpoints exposing snapshots, timelines, deltas, and forecasts.
 */

import { Router, Request, Response } from "express";
import { HistoryOrchestrator } from "./history-orchestrator";
import { TimeHorizon } from "./timeline-engine";
import { SnapshotEngine } from "./snapshot-engine";

const router = Router();

/**
 * GET /api/history/report
 * Returns the master consolidated historical snapshot report.
 */
router.get("/report", (req: Request, res: Response) => {
  try {
    const report = HistoryOrchestrator.compileMasterReport();
    res.json(report);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to compile historical master report.", details: err.message });
  }
});

/**
 * GET /api/history/snapshots
 * Returns the full immutable list of state snapshots in chronological order.
 */
router.get("/snapshots", (req: Request, res: Response) => {
  try {
    const snaps = HistoryOrchestrator.getSnapshots();
    res.json(snaps);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to fetch historical snapshots list.", details: err.message });
  }
});

/**
 * POST /api/history/snapshots
 * Triggers manual snapshot creation of the active EnterpriseState.
 */
router.post("/snapshots", (req: Request, res: Response) => {
  try {
    const source = String(req.body?.source || "manual_audit");
    const summary = String(req.body?.summary || "Ad-hoc manual state snapshot requested via API");
    
    const snap = SnapshotEngine.createManualSnapshot(source, summary);
    res.status(201).json({
      success: true,
      message: "Immutable state snapshot committed successfully.",
      snapshot: snap
    });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to trigger state snapshot capture.", details: err.message });
  }
});

/**
 * GET /api/history/timeline
 * Returns snapshots filtered within a specific time horizon.
 * Query Param: horizon (TODAY | YESTERDAY | LAST_7_DAYS | LAST_30_DAYS | LAST_QUARTER | LAST_YEAR)
 */
router.get("/timeline", (req: Request, res: Response) => {
  try {
    const horizonInput = String(req.query.horizon || "LAST_30_DAYS").toUpperCase() as TimeHorizon;
    const timeline = HistoryOrchestrator.getTimeline(horizonInput);
    res.json(timeline);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to filter historical timeline data.", details: err.message });
  }
});

/**
 * GET /api/history/delta
 * Computes percentage changes and trends relative to the start boundary of a horizon.
 * Query Param: horizon (TODAY | YESTERDAY | LAST_7_DAYS | LAST_30_DAYS | LAST_QUARTER | LAST_YEAR)
 */
router.get("/delta", (req: Request, res: Response) => {
  try {
    const horizonInput = String(req.query.horizon || "LAST_30_DAYS").toUpperCase() as TimeHorizon;
    const delta = HistoryOrchestrator.getDelta(horizonInput);
    res.json(delta);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to compute delta analytics for target horizon.", details: err.message });
  }
});

/**
 * GET /api/history/forecast
 * Computes deterministic future projection points for a specific metric.
 * Query Params:
 *  - metricKey (e.g. "finance.revenue.monthlyRecurringRevenueMRR")
 *  - displayName (e.g. "Monthly Recurring Revenue")
 *  - method (MOVING_AVERAGE | LINEAR_REGRESSION | EXPONENTIAL_SMOOTHING)
 *  - days (e.g. 30)
 */
router.get("/forecast", (req: Request, res: Response) => {
  try {
    const metricKey = String(req.query.metricKey || "finance.revenue.monthlyRecurringRevenueMRR");
    const displayName = String(req.query.displayName || "Metric Parameter");
    const method = String(req.query.method || "LINEAR_REGRESSION").toUpperCase() as any;
    const days = parseInt(String(req.query.days || "30")) || 30;

    const forecast = HistoryOrchestrator.getForecast(metricKey, displayName, method, days);
    res.json(forecast);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to calculate deterministic forecasting trend.", details: err.message });
  }
});

/**
 * GET /api/history/watchdog
 * Performs active cryptographic and logical audits on snapshot consistency.
 */
router.get("/watchdog", (req: Request, res: Response) => {
  try {
    const audit = HistoryOrchestrator.getWatchdog();
    res.json(audit);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to run history watchdog audit.", details: err.message });
  }
});

export default router;
export { router as historyRouter };
