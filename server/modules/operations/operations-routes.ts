/**
 * @file operations-routes.ts
 * @description Express Router exposing endpoints for Autonomous Operations & Production Automation.
 */

import { Router } from "express";
import { healthSupervisor } from "./health-supervisor";
import { maintenanceEngine } from "./maintenance-engine";
import { repairEngine } from "./repair-engine";
import { optimizationEngine } from "./optimization-engine";
import { incidentEngine } from "./incident-engine";
import { capacityEngine } from "./capacity-engine";
import { automationEngine } from "./automation-engine";
import { getOperationsHealthSummary } from "./operations-health";
import { operationsDb } from "./operations-db";

const router = Router();

// GET /api/operations/health
router.get(["/operations/health", "/api/operations/health"], async (req, res) => {
  const summary = await getOperationsHealthSummary();
  res.json({ success: true, data: summary });
});

// GET /api/operations/dashboard
router.get(["/operations/dashboard", "/api/operations/dashboard"], async (req, res) => {
  const health = await healthSupervisor.superviseAllSubsystems();
  const summary = await getOperationsHealthSummary();

  res.json({
    success: true,
    data: {
      health,
      summary,
      incidents: incidentEngine.getIncidents(),
      repairs: repairEngine.getRepairHistory(),
      maintenance: maintenanceEngine.getMaintenanceJobs(),
      optimizations: optimizationEngine.getOptimizationHistory(),
      capacity: capacityEngine.getCapacityForecasts(),
      eventConsole: operationsDb.eventConsole
    }
  });
});

// GET /api/operations/incidents
router.get(["/operations/incidents", "/api/operations/incidents"], (req, res) => {
  res.json({
    success: true,
    data: incidentEngine.getIncidents()
  });
});

// POST /api/operations/incident
router.post(["/operations/incident", "/api/operations/incident"], (req, res) => {
  const { title, severity, affectedSubsystems, rootCause } = req.body;
  const inc = incidentEngine.createIncident(
    title || "Manual Ops Alert",
    severity || "LOW",
    affectedSubsystems || ["System"],
    rootCause || "Operator requested manual inspection"
  );
  res.json({ success: true, data: inc });
});

// GET /api/operations/history
router.get(["/operations/history", "/api/operations/history"], (req, res) => {
  res.json({
    success: true,
    data: {
      repairs: repairEngine.getRepairHistory(),
      maintenance: maintenanceEngine.getMaintenanceJobs(),
      optimizations: optimizationEngine.getOptimizationHistory(),
      eventConsole: operationsDb.eventConsole
    }
  });
});

// GET /api/operations/maintenance
router.get(["/operations/maintenance", "/api/operations/maintenance"], (req, res) => {
  res.json({
    success: true,
    data: maintenanceEngine.getMaintenanceJobs()
  });
});

// POST /api/operations/maintenance
router.post(["/operations/maintenance", "/api/operations/maintenance"], async (req, res) => {
  const { category } = req.body;
  const result = await maintenanceEngine.runMaintenanceTask(category || "TEMP_FILES");
  res.json({ success: true, data: result });
});

// GET /api/operations/optimization
router.get(["/operations/optimization", "/api/operations/optimization"], (req, res) => {
  res.json({
    success: true,
    data: optimizationEngine.getOptimizationHistory()
  });
});

// POST /api/operations/optimize
router.post(["/operations/optimize", "/api/operations/optimize"], async (req, res) => {
  const { metricTarget } = req.body;
  const result = await optimizationEngine.runAutonomousOptimization(metricTarget);
  res.json({ success: true, data: result });
});

// GET /api/operations/capacity
router.get(["/operations/capacity", "/api/operations/capacity"], (req, res) => {
  res.json({
    success: true,
    data: capacityEngine.getCapacityForecasts()
  });
});

// POST /api/operations/repair
router.post(["/operations/repair", "/api/operations/repair"], async (req, res) => {
  const { targetSubsystem, triggerCause } = req.body;
  const repair = await repairEngine.executeSelfHealing(
    targetSubsystem || "YouTube Publisher",
    triggerCause || "Operator triggered manual repair pulse"
  );
  res.json({ success: true, data: repair });
});

// POST /api/operations/automation/run
router.post(["/operations/automation/run", "/api/operations/automation/run"], async (req, res) => {
  const result = await automationEngine.runFullAutonomousCycle();
  res.json({ success: true, data: result });
});

export default router;
