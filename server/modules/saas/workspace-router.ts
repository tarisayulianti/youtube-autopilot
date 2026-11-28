/**
 * SPRINT C9.1 — Enterprise SaaS Core Foundation
 * Workspace Express Router
 */

import { Router, Request, Response } from "express";
import { WorkspaceEngine } from "./workspace-engine";
import { WorkspaceContextManager } from "./workspace-context";

export const workspaceRouter = Router();

// GET /api/workspaces
workspaceRouter.get("/", (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId as string;
    const workspaces = WorkspaceEngine.getAllWorkspaces(tenantId);
    res.json({
      success: true,
      data: workspaces,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message || "Failed to fetch workspaces" }
    });
  }
});

// GET /api/workspaces/:id
workspaceRouter.get("/:id", (req: Request, res: Response) => {
  try {
    const ws = WorkspaceEngine.getWorkspaceById(req.params.id);
    if (!ws) {
      return res.status(404).json({
        success: false,
        data: null,
        error: { message: `Workspace ${req.params.id} not found` }
      });
    }
    res.json({
      success: true,
      data: ws,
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

// POST /api/workspaces
workspaceRouter.post("/", (req: Request, res: Response) => {
  try {
    const { tenantId, organizationId, name, slug, departmentId, teamId, region, channels } = req.body;
    const created = WorkspaceEngine.createWorkspace({
      tenantId: tenantId || "tenant-prod-alpha",
      organizationId: organizationId || "org-enterprise-01",
      name: name || "New Enterprise Workspace",
      slug: slug || `ws-${Date.now()}`,
      departmentId,
      teamId,
      region,
      channels
    });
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

// POST /api/workspaces/:id/clone
workspaceRouter.post("/:id/clone", (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    const cloned = WorkspaceEngine.cloneWorkspace(req.params.id, name || "Cloned Workspace");
    res.json({
      success: true,
      data: cloned,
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

// POST /api/workspaces/:id/archive
workspaceRouter.post("/:id/archive", (req: Request, res: Response) => {
  try {
    const archived = WorkspaceEngine.archiveWorkspace(req.params.id);
    res.json({
      success: true,
      data: archived,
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

// POST /api/workspaces/:id/restore
workspaceRouter.post("/:id/restore", (req: Request, res: Response) => {
  try {
    const restored = WorkspaceEngine.restoreWorkspace(req.params.id);
    res.json({
      success: true,
      data: restored,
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

// POST /api/workspaces/import
workspaceRouter.post("/import", (req: Request, res: Response) => {
  try {
    const imported = WorkspaceEngine.importWorkspace(req.body);
    res.json({
      success: true,
      data: imported,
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

// GET /api/workspaces/:id/export
workspaceRouter.get("/:id/export", (req: Request, res: Response) => {
  try {
    const exported = WorkspaceEngine.exportWorkspace(req.params.id);
    res.json({
      success: true,
      data: exported,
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

// POST /api/workspaces/:id/snapshot
workspaceRouter.post("/:id/snapshot", (req: Request, res: Response) => {
  try {
    const snapshot = WorkspaceEngine.createSnapshot(req.params.id);
    res.json({
      success: true,
      data: snapshot,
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

// POST /api/workspaces/:id/template
workspaceRouter.post("/:id/template", (req: Request, res: Response) => {
  try {
    const { templateName } = req.body;
    const template = WorkspaceEngine.makeTemplate(req.params.id, templateName || "Standard Template");
    res.json({
      success: true,
      data: template,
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
