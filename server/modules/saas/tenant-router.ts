/**
 * SPRINT C9.1 — Enterprise SaaS Core Foundation
 * Tenant Express Router
 */

import { Router, Request, Response } from "express";
import { TenantEngine } from "./tenant-engine";
import { TenantContextManager } from "./tenant-context";

export const tenantRouter = Router();

// GET /api/tenants
tenantRouter.get("/", (req: Request, res: Response) => {
  try {
    const tenants = TenantEngine.getAllTenants();
    res.json({
      success: true,
      data: tenants,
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

// GET /api/tenants/:id
tenantRouter.get("/:id", (req: Request, res: Response) => {
  try {
    const tenant = TenantEngine.getTenantById(req.params.id);
    if (!tenant) {
      return res.status(404).json({
        success: false,
        data: null,
        error: { message: `Tenant ${req.params.id} not found` }
      });
    }
    const context = TenantContextManager.getTenantContext(tenant.id);
    const isolation = TenantEngine.validateTenantIsolation(tenant.id);

    res.json({
      success: true,
      data: {
        tenant,
        context,
        isolation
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

// POST /api/tenants
tenantRouter.post("/", (req: Request, res: Response) => {
  try {
    const { organizationId, name, slug, type, region, metadata } = req.body;
    const created = TenantEngine.createTenant({
      organizationId: organizationId || "org-enterprise-01",
      name: name || "New Enterprise Tenant",
      slug: slug || `tenant-${Date.now()}`,
      type: type || "enterprise",
      region,
      metadata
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

// PATCH /api/tenants/:id/status
tenantRouter.patch("/:id/status", (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const updated = TenantEngine.updateTenantStatus(req.params.id, status);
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
