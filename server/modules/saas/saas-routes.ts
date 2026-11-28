/**
 * SPRINT C9.1 — Enterprise SaaS Core Foundation
 * Express Routers for SaaS Ecosystem
 */

import { Router, Request, Response } from "express";
import { SaaSEngine } from "./saas-engine";
import { OrganizationEngine } from "./organization-engine";
import { OrganizationPolicyEngine } from "./organization-policy";
import { QuotaEngine } from "./quota-engine";
import { UsageEngine } from "./usage-engine";
import { AuditEngine } from "./audit-engine";
import { TenantHealthEngine } from "./tenant-health";
import { tenantRouter } from "./tenant-router";
import { workspaceRouter } from "./workspace-router";

export { tenantRouter, workspaceRouter };

// 1. Master SaaS Router (/api/saas)
export const saasRouter = Router();

saasRouter.get("/", (req: Request, res: Response) => {
  try {
    const overview = SaaSEngine.getOverview();
    res.json({
      success: true,
      data: overview,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message }
    });
  }
});

saasRouter.get("/health", (req: Request, res: Response) => {
  try {
    const health = TenantHealthEngine.getHealth();
    res.json({
      success: true,
      data: health,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message }
    });
  }
});

// 2. Organization Router (/api/organizations)
export const organizationRouter = Router();

organizationRouter.get("/", (req: Request, res: Response) => {
  try {
    const orgs = OrganizationEngine.getAllOrganizations();
    res.json({
      success: true,
      data: orgs,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message }
    });
  }
});

organizationRouter.get("/:id", (req: Request, res: Response) => {
  try {
    const orgTree = OrganizationEngine.getOrganizationTree(req.params.id);
    if (!orgTree) {
      return res.status(404).json({
        success: false,
        data: null,
        error: { message: `Organization ${req.params.id} not found` }
      });
    }
    res.json({
      success: true,
      data: orgTree,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message }
    });
  }
});

organizationRouter.post("/", (req: Request, res: Response) => {
  try {
    const { name, code, policy } = req.body;
    const created = OrganizationEngine.createOrganization({ name, code, policy });
    res.json({
      success: true,
      data: created,
      error: null
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: err.message }
    });
  }
});

organizationRouter.post("/:id/departments", (req: Request, res: Response) => {
  try {
    const { name, code } = req.body;
    const updated = OrganizationEngine.addDepartment(req.params.id, { name, code });
    res.json({
      success: true,
      data: updated,
      error: null
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: err.message }
    });
  }
});

organizationRouter.post("/:id/teams", (req: Request, res: Response) => {
  try {
    const { name, departmentId } = req.body;
    const updated = OrganizationEngine.addTeam(req.params.id, { name, departmentId });
    res.json({
      success: true,
      data: updated,
      error: null
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: err.message }
    });
  }
});

// 3. Quota Router (/api/quota)
export const quotaRouter = Router();

quotaRouter.get("/", (req: Request, res: Response) => {
  try {
    const workspaceId = (req.query.workspaceId as string) || "ws-hq-command";
    const status = QuotaEngine.getQuotaStatus(workspaceId);
    res.json({
      success: true,
      data: status,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message }
    });
  }
});

quotaRouter.post("/consume", (req: Request, res: Response) => {
  try {
    const { workspaceId, metric, delta } = req.body;
    const result = QuotaEngine.consumeQuota(workspaceId || "ws-hq-command", metric, delta || 1);
    res.json({
      success: true,
      data: { consumed: result, metric, delta },
      error: null
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: err.message }
    });
  }
});

// 4. Usage Router (/api/usage)
export const usageRouter = Router();

usageRouter.get("/", (req: Request, res: Response) => {
  try {
    const workspaceId = (req.query.workspaceId as string) || "ws-hq-command";
    const summary = UsageEngine.getUsageSummary(workspaceId);
    res.json({
      success: true,
      data: summary,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message }
    });
  }
});

usageRouter.post("/record", (req: Request, res: Response) => {
  try {
    const { workspaceId, metrics } = req.body;
    const updated = UsageEngine.recordUsageBatch(workspaceId || "ws-hq-command", metrics || {});
    res.json({
      success: true,
      data: updated,
      error: null
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: err.message }
    });
  }
});

// 5. Audit Router (/api/audit)
export const auditRouter = Router();

auditRouter.get("/", (req: Request, res: Response) => {
  try {
    const limit = parseInt((req.query.limit as string) || "100", 10);
    const logs = AuditEngine.getAuditLogs(limit);
    const integrity = AuditEngine.verifyIntegrity();
    res.json({
      success: true,
      data: {
        logs,
        integrity
      },
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message }
    });
  }
});
