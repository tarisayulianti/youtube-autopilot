/**
 * @file observability-router.ts
 * @description Central Express Router for Platform Observability & Reliability.
 */

import { Router } from "express";
import { metricsEngine } from "./metrics-engine";
import { eventBusMonitor, SubsystemSource } from "./event-bus-monitor";
import { traceEngine } from "./trace-engine";
import { alertEngine, AlertSeverity } from "./alert-engine";
import { diagnosticsEngine } from "./diagnostics-engine";
import { performanceProfiler } from "./performance-profiler";
import { reliabilityMetricsEngine } from "./reliability-engine";
import { incidentStore } from "./incident-store";
import { getPlatformHealthV2 } from "./health-v2";

const router = Router();

// MODULE 1: Metrics
router.get(["/metrics", "/api/metrics"], (req, res) => {
  res.json({
    success: true,
    data: metricsEngine.getMetrics()
  });
});

// MODULE 2: Event Bus
router.get(["/event-bus/events", "/api/event-bus/events"], (req, res) => {
  const source = req.query.source as SubsystemSource;
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
  res.json({
    success: true,
    data: eventBusMonitor.getEvents(source, limit),
    stats: eventBusMonitor.getEventStats()
  });
});

router.post(["/event-bus/publish", "/api/event-bus/publish"], (req, res) => {
  const { source, target, action, durationMs, success, retryCount, correlationId, payloadSummary } = req.body;
  if (!source || !target || !action) {
    return res.status(400).json({ success: false, error: "source, target, and action required" });
  }

  const evt = eventBusMonitor.publishEvent({
    source,
    target,
    action,
    durationMs: durationMs || 10,
    success: success !== undefined ? success : true,
    retryCount: retryCount || 0,
    correlationId: correlationId || `corr-${Date.now()}`,
    payloadSummary
  });

  res.json({ success: true, data: evt });
});

// MODULE 3: System Traces
router.get(["/traces", "/api/traces"], (req, res) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
  res.json({
    success: true,
    data: traceEngine.getTraces(limit)
  });
});

router.get(["/traces/:traceId", "/api/traces/:traceId"], (req, res) => {
  const trace = traceEngine.getTraceById(req.params.traceId);
  if (!trace) {
    return res.status(404).json({ success: false, error: "Trace not found" });
  }
  res.json({ success: true, data: trace });
});

// MODULE 4: Alerts
router.get(["/alerts", "/api/alerts"], (req, res) => {
  const severity = req.query.severity as AlertSeverity;
  const includeResolved = req.query.includeResolved === "true";
  res.json({
    success: true,
    data: alertEngine.getAlerts(severity, includeResolved)
  });
});

router.post(["/alerts/:id/acknowledge", "/api/alerts/:id/acknowledge"], (req, res) => {
  const ok = alertEngine.acknowledgeAlert(req.params.id);
  res.json({ success: ok });
});

router.post(["/alerts/:id/resolve", "/api/alerts/:id/resolve"], (req, res) => {
  const ok = alertEngine.resolveAlert(req.params.id);
  res.json({ success: ok });
});

// MODULE 5: Diagnostics
router.get(["/diagnostics", "/api/diagnostics"], (req, res) => {
  res.json({
    success: true,
    data: diagnosticsEngine.runDiagnostics()
  });
});

// MODULE 6: Performance Profiler
router.get(["/performance", "/api/performance"], (req, res) => {
  res.json({
    success: true,
    data: performanceProfiler.getProfile()
  });
});

// MODULE 7: Reliability Engine
router.get(["/reliability", "/api/reliability"], (req, res) => {
  res.json({
    success: true,
    data: reliabilityMetricsEngine.getMetrics()
  });
});

// MODULE 9: Health Aggregator v2
router.get(["/platform/health-v2", "/api/platform/health-v2"], async (req, res) => {
  const healthV2 = await getPlatformHealthV2();
  res.json(healthV2);
});

// MODULE 10: Incident Timeline
router.get(["/incidents", "/api/incidents"], (req, res) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
  res.json({
    success: true,
    data: incidentStore.getIncidents(limit)
  });
});

router.post(["/incidents", "/api/incidents"], (req, res) => {
  const { rootCause, affectedSubsystem, start, resolution, severity, operatorNotes } = req.body;
  if (!rootCause || !affectedSubsystem) {
    return res.status(400).json({ success: false, error: "rootCause and affectedSubsystem required" });
  }

  const inc = incidentStore.recordIncident({
    rootCause,
    affectedSubsystem,
    start: start || new Date().toISOString(),
    resolution: resolution || "Investigating",
    severity: severity || "WARNING",
    operatorNotes: operatorNotes || "Recorded via API"
  });

  res.json({ success: true, data: inc });
});

export default router;
