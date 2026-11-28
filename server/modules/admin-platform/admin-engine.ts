/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * Master Administration Engine - Facade & Orchestration
 */

import { PlatformAdminEngine } from "./platform-admin";
import { TenantAdminEngine } from "./tenant-admin";
import { OrganizationAdminEngine } from "./organization-admin";
import { WorkspaceAdminEngine } from "./workspace-admin";
import { CustomerAdminEngine } from "./customer-admin";
import { BillingAdminEngine } from "./billing-admin";
import { LicenseAdminEngine } from "./license-admin";
import { QuotaAdminEngine } from "./quota-admin";
import { SupportAdminEngine } from "./support-admin";
import { AnnouncementEngine } from "./announcement-engine";
import { MaintenanceAdminEngine } from "./maintenance-admin";
import { AuditAdminEngine } from "./audit-admin";

export class AdminEngine {
  public static getMasterDashboard() {
    const overview = PlatformAdminEngine.getPlatformOverview();
    const tenants = TenantAdminEngine.getAllTenants();
    const customers = CustomerAdminEngine.getAllCustomers();
    const workspaces = WorkspaceAdminEngine.getAllWorkspaces();
    const invoices = BillingAdminEngine.getAllInvoices();
    const licenses = LicenseAdminEngine.getAllLicenses();
    const tickets = SupportAdminEngine.getAllTickets();
    const announcements = AnnouncementEngine.getAllAnnouncements();
    const maintenance = MaintenanceAdminEngine.getMaintenanceWindows();
    const auditLogs = AuditAdminEngine.getAuditTrail(25);

    return {
      overview,
      tenants,
      customers,
      workspaces,
      invoices,
      licenses,
      tickets,
      announcements,
      maintenance,
      auditLogs
    };
  }
}
