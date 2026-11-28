/**
 * SPRINT C9.2 — Enterprise Billing & Subscription Platform
 * Express Routers for Billing & Subscription Ecosystem
 */

import { Router, Request, Response } from "express";
import { SubscriptionEngine } from "./subscription-engine";
import { PlanEngine } from "./plan-engine";
import { LicenseEngine } from "./license-engine";
import { InvoiceEngine } from "./invoice-engine";
import { PaymentEngine } from "./payment-engine";
import { UsageMeterEngine } from "./usage-meter";
import { QuotaSyncEngine } from "./quota-sync";
import { BillingHealthEngine } from "./billing-health";
import { billingDb } from "./billing-db";

// 1. Master Billing Router (/api/billing)
export const billingMasterRouter = Router();

billingMasterRouter.get("/", (req: Request, res: Response) => {
  try {
    const plans = PlanEngine.getAllPlans();
    const subs = SubscriptionEngine.getAllSubscriptions();
    const invoices = InvoiceEngine.getAllInvoices();
    const licenses = LicenseEngine.getAllLicenses();
    const health = BillingHealthEngine.getHealthStatus();

    res.json({
      success: true,
      data: {
        plans,
        subscriptions: subs,
        invoices,
        licenses,
        health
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

billingMasterRouter.get("/health", (req: Request, res: Response) => {
  try {
    const health = BillingHealthEngine.getHealthStatus();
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

// 2. Subscriptions Router (/api/subscriptions)
export const subscriptionsRouter = Router();

subscriptionsRouter.get("/", (req: Request, res: Response) => {
  try {
    const orgId = req.query.orgId as string;
    const list = SubscriptionEngine.getAllSubscriptions(orgId);
    res.json({
      success: true,
      data: list,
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

subscriptionsRouter.get("/:id", (req: Request, res: Response) => {
  try {
    const sub = SubscriptionEngine.getSubscriptionById(req.params.id);
    if (!sub) {
      return res.status(404).json({
        success: false,
        data: null,
        error: { message: `Subscription ${req.params.id} not found` }
      });
    }
    res.json({
      success: true,
      data: sub,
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

subscriptionsRouter.post("/", (req: Request, res: Response) => {
  try {
    const { organizationId, tenantId, workspaceId, planId, cycle, initialSeats, trialDays, metadata } = req.body;
    const created = SubscriptionEngine.createSubscription({
      organizationId: organizationId || 'org-enterprise-01',
      tenantId: tenantId || 'tenant-prod-alpha',
      workspaceId,
      planId: planId || 'plan-enterprise',
      cycle,
      initialSeats,
      trialDays,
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

subscriptionsRouter.post("/:id/activate", (req: Request, res: Response) => {
  try {
    const updated = SubscriptionEngine.activate(req.params.id);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

subscriptionsRouter.post("/:id/suspend", (req: Request, res: Response) => {
  try {
    const updated = SubscriptionEngine.suspend(req.params.id, req.body.reason);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

subscriptionsRouter.post("/:id/resume", (req: Request, res: Response) => {
  try {
    const updated = SubscriptionEngine.resume(req.params.id);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

subscriptionsRouter.post("/:id/cancel", (req: Request, res: Response) => {
  try {
    const updated = SubscriptionEngine.cancel(req.params.id, req.body.immediate);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

subscriptionsRouter.post("/:id/seats", (req: Request, res: Response) => {
  try {
    const { userId, userEmail, role } = req.body;
    const updated = SubscriptionEngine.assignSeat(req.params.id, { userId, userEmail, role });
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 3. Plans Router (/api/plans)
export const plansRouter = Router();

plansRouter.get("/", (req: Request, res: Response) => {
  try {
    const plans = PlanEngine.getAllPlans();
    res.json({ success: true, data: plans, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

plansRouter.post("/", (req: Request, res: Response) => {
  try {
    const created = PlanEngine.createCustomPlan(req.body);
    res.json({ success: true, data: created, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 4. Licenses Router (/api/licenses)
export const licensesRouter = Router();

licensesRouter.get("/", (req: Request, res: Response) => {
  try {
    const orgId = req.query.orgId as string;
    const list = LicenseEngine.getAllLicenses(orgId);
    res.json({ success: true, data: list, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

licensesRouter.post("/", (req: Request, res: Response) => {
  try {
    const created = LicenseEngine.issueLicense(req.body);
    res.json({ success: true, data: created, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

licensesRouter.post("/validate", (req: Request, res: Response) => {
  try {
    const result = LicenseEngine.validateLicense(req.body.licenseKey);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 5. Invoices Router (/api/invoices)
export const invoicesRouter = Router();

invoicesRouter.get("/", (req: Request, res: Response) => {
  try {
    const orgId = req.query.orgId as string;
    const list = InvoiceEngine.getAllInvoices(orgId);
    res.json({ success: true, data: list, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

invoicesRouter.post("/", (req: Request, res: Response) => {
  try {
    const created = InvoiceEngine.generateInvoice(req.body);
    res.json({ success: true, data: created, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 6. Payments Router (/api/payments)
export const paymentsRouter = Router();

paymentsRouter.get("/", (req: Request, res: Response) => {
  try {
    const orgId = req.query.orgId as string;
    const list = PaymentEngine.getAllPayments(orgId);
    res.json({ success: true, data: list, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

paymentsRouter.post("/", (req: Request, res: Response) => {
  try {
    const recorded = PaymentEngine.recordPayment(req.body);
    res.json({ success: true, data: recorded, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 7. Usage Router (/api/billing/usage)
export const billingUsageRouter = Router();

billingUsageRouter.get("/", (req: Request, res: Response) => {
  try {
    const orgId = (req.query.orgId as string) || 'org-enterprise-01';
    const workspaceId = (req.query.workspaceId as string) || 'ws-hq-command';
    const meter = UsageMeterEngine.getMeter(orgId, workspaceId);
    res.json({ success: true, data: meter, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

billingUsageRouter.post("/record", (req: Request, res: Response) => {
  try {
    const { organizationId, workspaceId, metrics } = req.body;
    const updated = UsageMeterEngine.recordUsage({
      organizationId: organizationId || 'org-enterprise-01',
      workspaceId: workspaceId || 'ws-hq-command',
      metrics: metrics || {}
    });
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 8. Quota Router (/api/billing/quota)
export const billingQuotaRouter = Router();

billingQuotaRouter.get("/", (req: Request, res: Response) => {
  try {
    const orgId = (req.query.orgId as string) || 'org-enterprise-01';
    const workspaceId = (req.query.workspaceId as string) || 'ws-hq-command';
    const ledger = QuotaSyncEngine.syncWorkspaceQuota(orgId, workspaceId);
    res.json({ success: true, data: ledger, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});
