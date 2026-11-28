/**
 * @file telemetry-router.ts
 * @description Express routing layer for the Enterprise Telemetry Bus REST APIs.
 */

import { Router } from "express";
import { TelemetryBus } from "./telemetry-bus";
import { TelemetryHealth } from "./telemetry-health";
import { TelemetryWatchdog } from "./telemetry-watchdog";
import { TelemetryValidator } from "./telemetry-validator";
import { TelemetryEnvelope } from "../../connectors/core/telemetry-envelope";

const router = Router();
const telemetryBus = TelemetryBus.getInstance();

/**
 * GET /api/telemetry/health
 * Retrieves the high-level health report of the Telemetry Bus.
 */
router.get("/health", (req, res) => {
  try {
    const health = TelemetryHealth.getHealthReport();
    res.json(health);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to load telemetry health report", details: err.message });
  }
});

/**
 * GET /api/telemetry/events
 * Retrieves recently processed telemetry events from the replay ledger.
 */
router.get("/events", (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : undefined;
    const events = telemetryBus.replay(limit);
    res.json(events);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to load telemetry event streams", details: err.message });
  }
});

/**
 * GET /api/telemetry/watchdog
 * Retrieves current anomaly reports and security incidents from the watchdog.
 */
router.get("/watchdog", (req, res) => {
  try {
    // Run an on-demand staleness check before returning reports
    TelemetryWatchdog.performStalenessAudit();
    const incidents = TelemetryWatchdog.getIncidents();
    res.json(incidents);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to load telemetry watchdog logs", details: err.message });
  }
});

/**
 * GET /api/telemetry/statistics
 * Retrieves comprehensive connector statistics and data streaming latencies.
 */
router.get("/statistics", (req, res) => {
  try {
    const stats = TelemetryHealth.getStatistics();
    res.json(stats);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to load telemetry statistics", details: err.message });
  }
});

/**
 * GET /api/telemetry/report
 * Compiles a master diagnostic and auditing summary.
 */
router.get("/report", (req, res) => {
  try {
    TelemetryWatchdog.performStalenessAudit();
    const health = TelemetryHealth.getHealthReport();
    const statistics = TelemetryHealth.getStatistics();
    const incidents = TelemetryWatchdog.getIncidents();
    const recentEvents = telemetryBus.replay(10);
    const enterpriseState = telemetryBus.getEnterpriseState();

    res.json({
      timestamp: new Date().toISOString(),
      health,
      statistics,
      incidentsCount: incidents.length,
      incidents,
      recentEventsCount: recentEvents.length,
      recentEvents,
      enterpriseState,
    });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to compile master telemetry report", details: err.message });
  }
});

/**
 * POST /api/telemetry/ingest
 * Injects a test/raw event into the Telemetry Bus pipeline.
 */
router.post("/ingest", async (req, res) => {
  try {
    const rawEnvelope = req.body as TelemetryEnvelope;
    
    // Ensure basic required envelope format exists for raw injections
    const envelope: TelemetryEnvelope = {
      id: rawEnvelope.id || `evt_${Math.floor(Math.random() * 1000000)}_${Date.now()}`,
      timestamp: rawEnvelope.timestamp || new Date().toISOString(),
      source: rawEnvelope.source || "api_injection",
      connector: rawEnvelope.connector || "custom_test",
      version: rawEnvelope.version || "1.0.0",
      quality: rawEnvelope.quality || { confidence: 1.0, freshness: 1.0, latencyMs: 0, isCached: false },
      payload: rawEnvelope.payload || {},
      metadata: rawEnvelope.metadata || { schemaVersion: "1.0.0", correlationId: `corr_${Date.now()}` }
    };

    const ingested = await telemetryBus.publish(envelope);
    res.status(201).json({
      success: true,
      message: "Event ingested successfully into the Telemetry Bus",
      envelope: ingested,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      error: "Ingestion failed",
      details: err.message,
    });
  }
});

/**
 * POST /api/telemetry/reset
 * Resets the Telemetry Bus caches and incident lists (for testing/diagnostics).
 */
router.post("/reset", (req, res) => {
  try {
    telemetryBus.clearAllState();
    TelemetryHealth.resetStats();
    TelemetryWatchdog.clearIncidents();
    TelemetryValidator.clearCache();
    res.json({ success: true, message: "Telemetry Bus reset successfully." });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to reset telemetry systems", details: err.message });
  }
});

export default router;
export { router as telemetryRouter };
