/**
 * @file state-router.ts
 * @description Express router exposing REST APIs for the canonical Enterprise State Synchronization Layer.
 */

import { Router } from "express";
import { EnterpriseStateManager } from "./enterprise-state-manager";
import { EnterpriseStateOrchestrator } from "./enterprise-state-orchestrator";
import { EnterpriseStateStore } from "./enterprise-state-store";

const router = Router();

/**
 * GET /api/state
 * Retrieves the current read-only EnterpriseState.
 */
router.get("/", (req, res) => {
  try {
    const state = EnterpriseStateManager.getCurrentState();
    res.json(state);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to fetch current Enterprise State.", details: err.message });
  }
});

/**
 * GET /api/state/history
 * Retrieves the complete chronological history of immutable snapshots.
 */
router.get("/history", (req, res) => {
  try {
    const history = EnterpriseStateManager.getHistory();
    res.json(history);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to fetch state snapshot history.", details: err.message });
  }
});

/**
 * GET /api/state/diff
 * Calculates the delta diff between either two historical versions (v1 vs v2) 
 * or between current state and a historical rollback version target.
 */
router.get("/diff", (req, res) => {
  try {
    const { v1, v2, previewRollback } = req.query;

    if (previewRollback) {
      const result = EnterpriseStateManager.previewRollback(String(previewRollback));
      if (!result.success) {
        return res.status(404).json({ error: result.error });
      }
      return res.json(result.diff);
    }

    if (v1 && v2) {
      const history = EnterpriseStateManager.getHistory();
      const snap1 = history.find(s => s.versionMetadata.stateVersion === v1);
      const snap2 = history.find(s => s.versionMetadata.stateVersion === v2);

      if (!snap1 || !snap2) {
        return res.status(404).json({ error: `Could not locate snapshots with versions "${v1}" or "${v2}".` });
      }

      const diff = EnterpriseStateManager.calculateDiff(snap1.state, snap2.state);
      return res.json(diff);
    }

    // Default: compare the current state with the most recent baseline/historical state
    const history = EnterpriseStateManager.getHistory();
    if (history.length < 2) {
      return res.json({ message: "Not enough historical snapshots to calculate delta.", added: [], updated: [], removed: [], deltaMetrics: [], globalHealthChange: null });
    }
    const diff = EnterpriseStateManager.calculateDiff(history[1].state, history[0].state);
    res.json(diff);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to calculate state comparison diffs.", details: err.message });
  }
});

/**
 * GET /api/state/watchdog
 * Retrieves current anomaly reports and logs from the State Watchdog.
 */
router.get("/watchdog", (req, res) => {
  try {
    const incidents = EnterpriseStateManager.getWatchdogIncidents();
    res.json(incidents);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to fetch watchdog incident registry.", details: err.message });
  }
});

/**
 * GET /api/state/report
 * Compiles a master health, synchronization, and compliance audit diagnostic report.
 */
router.get("/report", (req, res) => {
  try {
    const currentState = EnterpriseStateManager.getCurrentState();
    const history = EnterpriseStateManager.getHistory();
    const watchdogIncidents = EnterpriseStateManager.getWatchdogIncidents();
    const performance = EnterpriseStateOrchestrator.getPerformanceMetrics();
    const checksum = EnterpriseStateStore.getInstance().calculateChecksum(currentState);

    // Compute state integrity score (100 base, subtract points for active watchdog issues)
    let stateIntegrityScore = 100;
    stateIntegrityScore -= watchdogIncidents.filter(i => i.severity === "CRITICAL").length * 20;
    stateIntegrityScore -= watchdogIncidents.filter(i => i.severity === "HIGH").length * 10;
    stateIntegrityScore -= watchdogIncidents.filter(i => i.severity === "MEDIUM").length * 5;
    stateIntegrityScore -= watchdogIncidents.filter(i => i.severity === "LOW").length * 2;
    stateIntegrityScore = Math.max(0, stateIntegrityScore);

    res.json({
      timestamp: new Date().toISOString(),
      stateIntegrityScore,
      performance,
      watchdogSummary: {
        totalIncidents: watchdogIncidents.length,
        criticalCount: watchdogIncidents.filter(i => i.severity === "CRITICAL").length,
        highCount: watchdogIncidents.filter(i => i.severity === "HIGH").length,
        incidents: watchdogIncidents,
      },
      stateSummary: {
        currentVersionId: history[0]?.versionMetadata?.stateVersion || "baseline",
        checksum,
        totalHistoricalVersions: history.length,
        latestChangeSummary: history[0]?.versionMetadata?.changeSummary || "No updates applied",
        connectorSource: history[0]?.versionMetadata?.connectorSource || "system",
      },
      currentState,
    });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to compile master state synchronization report.", details: err.message });
  }
});

/**
 * POST /api/state/reset
 * Resets the in-memory state, history buffers, and performance statistics.
 */
router.post("/reset", (req, res) => {
  try {
    EnterpriseStateManager.resetToBaseline();
    EnterpriseStateOrchestrator.resetMetrics();
    res.json({ success: true, message: "Enterprise State Synchronizer successfully reset to baseline." });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to reset State Synchronization Layer.", details: err.message });
  }
});

export default router;
export { router as stateRouter };
