/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * Express Routers for Master Administration Ecosystem
 */

import { Router, Request, Response } from "express";
import { AdminEngine } from "./admin-engine";
import { TenantAdminEngine } from "./tenant-admin";
import { OrganizationAdminEngine } from "./organization-admin";
import { CustomerAdminEngine } from "./customer-admin";
import { WorkspaceAdminEngine } from "./workspace-admin";
import { LicenseAdminEngine } from "./license-admin";
import { BillingAdminEngine } from "./billing-admin";
import { QuotaAdminEngine } from "./quota-admin";
import { SupportAdminEngine } from "./support-admin";
import { AnnouncementEngine } from "./announcement-engine";
import { MaintenanceAdminEngine } from "./maintenance-admin";
import { PlatformAdminEngine } from "./platform-admin";
import { AdminHealthEngine } from "./admin-health";
import { AuditAdminEngine } from "./audit-admin";

// 1. Master Admin Router (/api/admin)
export const masterAdminRouter = Router();

masterAdminRouter.get("/", (req: Request, res: Response) => {
  try {
    const dash = AdminEngine.getMasterDashboard();
    res.json({ success: true, data: dash, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 2. Organizations Router (/api/admin/organizations)
export const adminOrganizationsRouter = Router();

adminOrganizationsRouter.get("/", (req: Request, res: Response) => {
  try {
    const orgs = OrganizationAdminEngine.getAllOrganizations();
    res.json({ success: true, data: orgs, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminOrganizationsRouter.get("/:id", (req: Request, res: Response) => {
  try {
    const details = OrganizationAdminEngine.getOrganizationDetails(req.params.id);
    res.json({ success: true, data: details, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminOrganizationsRouter.put("/:id", (req: Request, res: Response) => {
  try {
    const updated = OrganizationAdminEngine.updateOrganization(req.params.id, req.body);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminOrganizationsRouter.post("/:id/freeze", (req: Request, res: Response) => {
  try {
    const result = OrganizationAdminEngine.freezeOrganization(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminOrganizationsRouter.post("/:id/archive", (req: Request, res: Response) => {
  try {
    const result = OrganizationAdminEngine.archiveOrganization(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminOrganizationsRouter.post("/:id/restore", (req: Request, res: Response) => {
  try {
    const result = OrganizationAdminEngine.restoreOrganization(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminOrganizationsRouter.post("/:id/transfer-ownership", (req: Request, res: Response) => {
  try {
    const { newOwnerEmail } = req.body;
    const result = OrganizationAdminEngine.transferOwnership(req.params.id, newOwnerEmail);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 3. Tenants Router (/api/admin/tenants)
export const adminTenantsRouter = Router();

adminTenantsRouter.get("/", (req: Request, res: Response) => {
  try {
    const tenants = TenantAdminEngine.getAllTenants();
    res.json({ success: true, data: tenants, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminTenantsRouter.post("/", (req: Request, res: Response) => {
  try {
    const tenant = TenantAdminEngine.createTenant(req.body);
    res.json({ success: true, data: tenant, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminTenantsRouter.post("/:tenantId/suspend", (req: Request, res: Response) => {
  try {
    const result = TenantAdminEngine.suspendTenant(req.params.tenantId);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminTenantsRouter.post("/:tenantId/reactivate", (req: Request, res: Response) => {
  try {
    const result = TenantAdminEngine.reactivateTenant(req.params.tenantId);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminTenantsRouter.post("/:tenantId/clone", (req: Request, res: Response) => {
  try {
    const { targetTenantId, newCompanyName } = req.body;
    const cloned = TenantAdminEngine.cloneTenant(req.params.tenantId, targetTenantId, newCompanyName);
    res.json({ success: true, data: cloned, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminTenantsRouter.post("/:tenantId/merge", (req: Request, res: Response) => {
  try {
    const { targetTenantId } = req.body;
    const result = TenantAdminEngine.mergeTenants(req.params.tenantId, targetTenantId);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminTenantsRouter.post("/:tenantId/split", (req: Request, res: Response) => {
  try {
    const { newTenantId, newCompanyName } = req.body;
    const result = TenantAdminEngine.splitTenant(req.params.tenantId, newTenantId, newCompanyName);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 4. Customers Router (/api/admin/customers)
export const adminCustomersRouter = Router();

adminCustomersRouter.get("/", (req: Request, res: Response) => {
  try {
    const q = req.query.query as string;
    const custs = q ? CustomerAdminEngine.searchCustomers(q) : CustomerAdminEngine.getAllCustomers();
    res.json({ success: true, data: custs, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminCustomersRouter.post("/:id/suspend", (req: Request, res: Response) => {
  try {
    const result = CustomerAdminEngine.suspendCustomer(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminCustomersRouter.post("/:id/ban", (req: Request, res: Response) => {
  try {
    const result = CustomerAdminEngine.banCustomer(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminCustomersRouter.post("/:id/reactivate", (req: Request, res: Response) => {
  try {
    const result = CustomerAdminEngine.reactivateCustomer(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminCustomersRouter.post("/:id/reset-mfa", (req: Request, res: Response) => {
  try {
    const result = CustomerAdminEngine.resetMfa(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminCustomersRouter.post("/:id/reset-api-keys", (req: Request, res: Response) => {
  try {
    const result = CustomerAdminEngine.resetApiKeys(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminCustomersRouter.post("/:id/reset-sessions", (req: Request, res: Response) => {
  try {
    const result = CustomerAdminEngine.resetSessions(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 5. Workspaces Router (/api/admin/workspaces)
export const adminWorkspacesRouter = Router();

adminWorkspacesRouter.get("/", (req: Request, res: Response) => {
  try {
    const workspaces = WorkspaceAdminEngine.getAllWorkspaces();
    res.json({ success: true, data: workspaces, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminWorkspacesRouter.post("/", (req: Request, res: Response) => {
  try {
    const ws = WorkspaceAdminEngine.createWorkspace(req.body);
    res.json({ success: true, data: ws, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminWorkspacesRouter.post("/:wsId/freeze", (req: Request, res: Response) => {
  try {
    const result = WorkspaceAdminEngine.freezeWorkspace(req.params.wsId);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 6. Licenses Router (/api/admin/licenses)
export const adminLicensesRouter = Router();

adminLicensesRouter.get("/", (req: Request, res: Response) => {
  try {
    const licenses = LicenseAdminEngine.getAllLicenses();
    res.json({ success: true, data: licenses, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminLicensesRouter.post("/", (req: Request, res: Response) => {
  try {
    const lic = LicenseAdminEngine.generateLicense(req.body);
    res.json({ success: true, data: lic, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminLicensesRouter.post("/:id/revoke", (req: Request, res: Response) => {
  try {
    const result = LicenseAdminEngine.revokeLicense(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 7. Billing Router (/api/admin/billing)
export const adminBillingRouter = Router();

adminBillingRouter.get("/", (req: Request, res: Response) => {
  try {
    const invoices = BillingAdminEngine.getAllInvoices();
    res.json({ success: true, data: invoices, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminBillingRouter.post("/manual-invoice", (req: Request, res: Response) => {
  try {
    const inv = BillingAdminEngine.issueManualInvoice(req.body);
    res.json({ success: true, data: inv, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminBillingRouter.post("/refund", (req: Request, res: Response) => {
  try {
    const { invoiceId, amount } = req.body;
    const result = BillingAdminEngine.processRefund(invoiceId, amount);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 8. Support Router (/api/admin/support)
export const adminSupportRouter = Router();

adminSupportRouter.get("/", (req: Request, res: Response) => {
  try {
    const tickets = SupportAdminEngine.getAllTickets();
    res.json({ success: true, data: tickets, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminSupportRouter.post("/:id/assign", (req: Request, res: Response) => {
  try {
    const { assignee } = req.body;
    const result = SupportAdminEngine.assignTicket(req.params.id, assignee || 'Senior Platform Engineer');
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminSupportRouter.post("/:id/priority", (req: Request, res: Response) => {
  try {
    const { priority } = req.body;
    const result = SupportAdminEngine.updatePriority(req.params.id, priority);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminSupportRouter.post("/:id/resolve", (req: Request, res: Response) => {
  try {
    const { resolution } = req.body;
    const result = SupportAdminEngine.resolveTicket(req.params.id, resolution || 'Issue resolved by platform ops.');
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 9. Maintenance Router (/api/admin/maintenance)
export const adminMaintenanceRouter = Router();

adminMaintenanceRouter.get("/", (req: Request, res: Response) => {
  try {
    const windows = MaintenanceAdminEngine.getMaintenanceWindows();
    res.json({ success: true, data: windows, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminMaintenanceRouter.post("/", (req: Request, res: Response) => {
  try {
    const maint = MaintenanceAdminEngine.scheduleMaintenance(req.body);
    res.json({ success: true, data: maint, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminMaintenanceRouter.post("/:id/activate", (req: Request, res: Response) => {
  try {
    const result = MaintenanceAdminEngine.activateMode(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminMaintenanceRouter.post("/:id/deactivate", (req: Request, res: Response) => {
  try {
    const result = MaintenanceAdminEngine.deactivateMode(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 10. Platform Overview Router (/api/admin/platform)
export const adminPlatformOverviewRouter = Router();

adminPlatformOverviewRouter.get("/", (req: Request, res: Response) => {
  try {
    const overview = PlatformAdminEngine.getPlatformOverview();
    res.json({ success: true, data: overview, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 11. Health Router (/api/admin/health)
export const adminHealthRouter = Router();

adminHealthRouter.get("/", (req: Request, res: Response) => {
  try {
    const health = AdminHealthEngine.getHealthReport();
    res.json({ success: true, data: health, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 12. Announcements Router (/api/admin/announcements)
export const adminAnnouncementsRouter = Router();

adminAnnouncementsRouter.get("/", (req: Request, res: Response) => {
  try {
    const list = AnnouncementEngine.getAllAnnouncements();
    res.json({ success: true, data: list, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminAnnouncementsRouter.post("/", (req: Request, res: Response) => {
  try {
    const ann = AnnouncementEngine.createAnnouncement(req.body);
    res.json({ success: true, data: ann, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

adminAnnouncementsRouter.post("/:id/toggle", (req: Request, res: Response) => {
  try {
    const result = AnnouncementEngine.toggleAnnouncement(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 13. Audit Router (/api/admin/audit)
export const adminAuditRouter = Router();

adminAuditRouter.get("/", (req: Request, res: Response) => {
  try {
    const logs = AuditAdminEngine.getAuditTrail(100);
    res.json({ success: true, data: logs, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});
