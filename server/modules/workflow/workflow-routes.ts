/**
 * @file workflow-routes.ts
 * @description Express Router for Enterprise Workflow Automation API Endpoints.
 */

import { Router } from "express";
import { workflowEngine } from "./workflow-engine";
import { workflowDb } from "./workflow-db";
import { workflowHealthChecker } from "./workflow-health";
import { workflowMonitor } from "./workflow-monitor";
import { workflowTemplateCatalog } from "./workflow-template";
import { workflowApprovalManager } from "./workflow-approval";
import { workflowHistoryLogger } from "./workflow-history";

const router = Router();

// Health Check
router.get(["/workflows/health", "/api/workflows/health", "/health"], (req, res) => {
  const health = workflowHealthChecker.getHealthStatus();
  res.json({ success: true, data: health });
});

// Telemetry & Statistics Monitor
router.get(["/workflows/monitor", "/api/workflows/monitor", "/monitor"], (req, res) => {
  const telemetry = workflowMonitor.getDashboardTelemetry();
  res.json({ success: true, data: telemetry });
});

// List Workflows
router.get(["/workflows", "/api/workflows"], (req, res) => {
  const orgId = (req.query.organizationId as string) || "org-default-001";
  const list = workflowEngine.getWorkflows(orgId);
  res.json({ success: true, data: list });
});

// Get Single Workflow
router.get(["/workflows/:workflowId", "/api/workflows/:workflowId"], (req, res) => {
  const wf = workflowEngine.getWorkflowById(req.params.workflowId);
  if (!wf) {
    return res.status(404).json({ success: false, error: "Workflow not found" });
  }
  res.json({ success: true, data: wf });
});

// Create Workflow
router.post(["/workflows", "/api/workflows"], (req, res) => {
  try {
    const created = workflowEngine.createWorkflow(req.body);
    res.json({ success: true, data: created });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

// Update Workflow
router.put(["/workflows/:workflowId", "/api/workflows/:workflowId"], (req, res) => {
  const updated = workflowEngine.updateWorkflow(req.params.workflowId, req.body);
  if (!updated) {
    return res.status(404).json({ success: false, error: "Workflow not found" });
  }
  res.json({ success: true, data: updated });
});

// Delete Workflow
router.delete(["/workflows/:workflowId", "/api/workflows/:workflowId"], (req, res) => {
  const success = workflowEngine.deleteWorkflow(req.params.workflowId);
  res.json({ success });
});

// Trigger / Execute Workflow Run
router.post(["/workflows/:workflowId/trigger", "/api/workflows/:workflowId/trigger"], (req, res) => {
  try {
    const { inputPayload, priority } = req.body;
    const run = workflowEngine.triggerWorkflow(req.params.workflowId, inputPayload || {}, priority || "MEDIUM");
    res.json({ success: true, data: run });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

// Retry Run
router.post(["/workflows/runs/:runId/retry", "/api/workflows/runs/:runId/retry"], (req, res) => {
  const run = workflowEngine.retryRun(req.params.runId);
  res.json({ success: !!run, data: run });
});

// Pause Run
router.post(["/workflows/runs/:runId/pause", "/api/workflows/runs/:runId/pause"], (req, res) => {
  const run = workflowEngine.pauseRun(req.params.runId);
  res.json({ success: !!run, data: run });
});

// Resume Run
router.post(["/workflows/runs/:runId/resume", "/api/workflows/runs/:runId/resume"], (req, res) => {
  const run = workflowEngine.resumeRun(req.params.runId);
  res.json({ success: !!run, data: run });
});

// Cancel Run
router.post(["/workflows/runs/:runId/cancel", "/api/workflows/runs/:runId/cancel"], (req, res) => {
  const run = workflowEngine.cancelRun(req.params.runId);
  res.json({ success: !!run, data: run });
});

// Clone Workflow
router.post(["/workflows/:workflowId/clone", "/api/workflows/:workflowId/clone"], (req, res) => {
  const clone = workflowEngine.cloneWorkflow(req.params.workflowId, req.body?.newName);
  res.json({ success: !!clone, data: clone });
});

// Templates Catalog
router.get(["/workflows/templates/catalog", "/api/workflows/templates/catalog"], (req, res) => {
  const templates = workflowTemplateCatalog.getTemplates();
  res.json({ success: true, data: templates });
});

// Instantiate Template
router.post(["/workflows/templates/:templateId/instantiate", "/api/workflows/templates/:templateId/instantiate"], (req, res) => {
  const { organizationId, workspaceId, channelId, customName } = req.body;
  const instance = workflowTemplateCatalog.createWorkflowFromTemplate(
    req.params.templateId,
    organizationId,
    workspaceId,
    channelId,
    customName
  );
  res.json({ success: !!instance, data: instance });
});

// Approvals Queue & Decision
router.get(["/workflows/approvals/pending", "/api/workflows/approvals/pending"], (req, res) => {
  const pending = workflowApprovalManager.getPendingApprovals();
  res.json({ success: true, data: pending });
});

router.post(["/workflows/approvals/:approvalId/decide", "/api/workflows/approvals/:approvalId/decide"], (req, res) => {
  const { decision, approverUserId, comment } = req.body;
  const result = workflowApprovalManager.decideApproval(req.params.approvalId, decision, approverUserId, comment);
  res.json({ success: !!result, data: result });
});

// History & Logs
router.get(["/workflows/runs/:runId/history", "/api/workflows/runs/:runId/history"], (req, res) => {
  const history = workflowHistoryLogger.getHistoryByRunId(req.params.runId);
  res.json({ success: true, data: history });
});

router.get(["/workflows/runs/:runId/logs", "/api/workflows/runs/:runId/logs"], (req, res) => {
  const logs = workflowHistoryLogger.getLogsByRunId(req.params.runId);
  res.json({ success: true, data: logs });
});

// Import & Export
router.get(["/workflows/:workflowId/export", "/api/workflows/:workflowId/export"], (req, res) => {
  const wf = workflowEngine.getWorkflowById(req.params.workflowId);
  if (!wf) return res.status(404).json({ success: false, error: "Workflow not found" });
  res.setHeader("Content-Type", "application/json");
  res.send(JSON.stringify(wf, null, 2));
});

router.post(["/workflows/import", "/api/workflows/import"], (req, res) => {
  try {
    const imported = workflowEngine.createWorkflow(req.body);
    res.json({ success: true, data: imported });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

export default router;
