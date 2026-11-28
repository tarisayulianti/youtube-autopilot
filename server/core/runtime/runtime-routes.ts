/**
 * Observability & Health Monitoring API Router
 * Serves live health metrics, subsystem status, connector telemetry, and alerts under /api/runtime/*
 */

import { Router, Request, Response } from "express";
import { runtimeHealthRegistry } from "./runtime-health";
import { heartbeatService } from "./heartbeat";
import { connectorHealthMonitor } from "./connector-health";
import { watchdogMonitor } from "./watchdog-monitor";
import { telemetryMonitor } from "./telemetry-monitor";
import { memoryDiagnostics } from "./memory-diagnostics";
import { errorClassifier } from "./error-classifier";
import { alertEngine } from "./alert-engine";
import { apiMetricsTracker } from "./api-metrics";
import { getSimulationModeState, setSimulationMode } from "./simulation-mode";

const router = Router();

/**
 * GET /api/runtime/simulation-mode
 * Returns current Mock (Simulasi Lokal) vs Live API execution state
 */
router.get("/simulation-mode", (req: Request, res: Response) => {
  try {
    const state = getSimulationModeState();
    res.json({ success: true, data: state, error: null });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err?.message || "Failed to read simulation mode state" },
    });
  }
});

/**
 * POST /api/runtime/simulation-mode
 * Toggles Mock (Simulasi Lokal) mode on or off
 */
router.post("/simulation-mode", (req: Request, res: Response) => {
  try {
    const { enabled, mode, reason } = req.body || {};
    let nextEnabled: boolean;

    if (typeof enabled === "boolean") {
      nextEnabled = enabled;
    } else if (mode === "MOCK_LOCAL" || mode === "LIVE_API") {
      nextEnabled = mode === "MOCK_LOCAL";
    } else {
      return res.status(400).json({
        success: false,
        data: null,
        error: { message: "Invalid payload: provide boolean 'enabled' or mode 'MOCK_LOCAL' | 'LIVE_API'." },
      });
    }

    const updated = setSimulationMode(nextEnabled, typeof reason === "string" ? reason : undefined);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err?.message || "Failed to update simulation mode" },
    });
  }
});

/**
 * GET /api/runtime/simulation-mode/health
 * Health check for simulation mode subsystem
 */
router.get("/simulation-mode/health", (req: Request, res: Response) => {
  const state = getSimulationModeState();
  res.json({
    success: true,
    data: { status: "UP", mode: state.mode, enabled: state.enabled },
    error: null,
  });
});

/**
 * GET /api/runtime/health
 * Returns overall system health and status for all 15 core subsystems
 */
router.get("/health", (req: Request, res: Response) => {
  const health = runtimeHealthRegistry.getHealthReport();
  res.json(health);
});

/**
 * GET /api/runtime/metrics
 * Returns Node runtime metrics, heartbeats, CPU/memory, and REST API performance
 */
router.get("/metrics", (req: Request, res: Response) => {
  const heartbeat = heartbeatService.getLastHeartbeat();
  const apiMetrics = apiMetricsTracker.getReport();
  res.json({
    heartbeat,
    apiMetrics,
  });
});

/**
 * GET /api/runtime/connectors
 * Returns sync health, records fetched, and OAuth expiration for all connectors
 */
router.get("/connectors", (req: Request, res: Response) => {
  const overview = connectorHealthMonitor.getOverview();
  res.json(overview);
});

/**
 * GET /api/runtime/watchdogs
 * Returns execution state, objects checked, and recoveries for all watchdogs
 */
router.get("/watchdogs", (req: Request, res: Response) => {
  const overview = watchdogMonitor.getOverview();
  res.json(overview);
});

/**
 * GET /api/runtime/eventbus
 * Returns TelemetryBus throughput, queue depth, latency, and distribution
 */
router.get("/eventbus", (req: Request, res: Response) => {
  const metrics = telemetryMonitor.getMetrics();
  res.json(metrics);
});

/**
 * GET /api/runtime/memory
 * Returns Node process heap, RSS, external buffers, and allocation diagnostics
 */
router.get("/memory", (req: Request, res: Response) => {
  const diagnostics = memoryDiagnostics.getDiagnostics();
  res.json(diagnostics);
});

/**
 * GET /api/runtime/errors
 * Returns 10-domain error classification statistics and recent error logs
 */
router.get("/errors", (req: Request, res: Response) => {
  const stats = errorClassifier.getStatistics();
  res.json(stats);
});

/**
 * GET /api/runtime/alerts
 * Returns active, resolved, and categorized system alerts
 */
router.get("/alerts", (req: Request, res: Response) => {
  const summary = alertEngine.getSummary();
  res.json(summary);
});

export default router;
