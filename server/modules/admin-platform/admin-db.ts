/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * Master Administration Database & State Store
 */

export interface SystemAnnouncement {
  id: string;
  title: string;
  content: string;
  type: 'global' | 'organization' | 'workspace' | 'maintenance' | 'incident' | 'security' | 'product_update';
  targetOrgId?: string;
  targetWorkspaceId?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  isActive: boolean;
  createdAt: string;
  expiresAt?: string;
}

export interface MaintenanceWindow {
  id: string;
  title: string;
  description: string;
  mode: 'maintenance_window' | 'emergency_mode' | 'read_only' | 'platform_lock' | 'workspace_lock';
  affectedServices: string[];
  startTime: string;
  endTime: string;
  isActive: boolean;
  createdBy: string;
}

export interface AdminAuditEntry {
  id: string;
  operatorId: string;
  operatorEmail: string;
  action: string;
  targetType: 'tenant' | 'organization' | 'customer' | 'workspace' | 'billing' | 'license' | 'system';
  targetId: string;
  changes: Record<string, any>;
  ipAddress: string;
  timestamp: string;
}

export interface AdminCustomerRecord {
  id: string;
  email: string;
  fullName: string;
  organizationId: string;
  tenantId: string;
  status: 'active' | 'suspended' | 'banned';
  mfaEnabled: boolean;
  lastLoginAt: string;
  createdAt: string;
}

export interface AdminSupportTicket {
  id: string;
  ticketNumber: string;
  organizationId: string;
  submittedBy: string;
  subject: string;
  category: 'bug' | 'feature_request' | 'billing' | 'technical' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'escalated' | 'resolved' | 'closed';
  assignedTo?: string;
  internalNotes: string[];
  messages: Array<{
    sender: string;
    text: string;
    isInternal: boolean;
    timestamp: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

class AdminDatabase {
  private announcements: Map<string, SystemAnnouncement> = new Map();
  private maintenanceWindows: Map<string, MaintenanceWindow> = new Map();
  private auditLogs: AdminAuditEntry[] = [];
  private customers: Map<string, AdminCustomerRecord> = new Map();
  private supportTickets: Map<string, AdminSupportTicket> = new Map();

  constructor() {
    this.seedDefaults();
  }

  private seedDefaults() {
    // Seed Announcements
    const ann1: SystemAnnouncement = {
      id: 'ann-01',
      title: 'Global Platform Update v9.4 Available',
      content: 'Enterprise Admin Platform & Master Control Cockpit is now fully operational.',
      type: 'product_update',
      priority: 'high',
      isActive: true,
      createdAt: new Date().toISOString()
    };
    this.announcements.set(ann1.id, ann1);

    // Seed Maintenance Window
    const maint1: MaintenanceWindow = {
      id: 'maint-01',
      title: 'Scheduled Database Maintenance & Scaling',
      description: 'Routine index optimization across multi-region clusters.',
      mode: 'maintenance_window',
      affectedServices: ['Database Indexing', 'Cache Invalidation'],
      startTime: new Date(Date.now() + 86400000).toISOString(),
      endTime: new Date(Date.now() + 90000000).toISOString(),
      isActive: false,
      createdBy: 'admin@autonomous-ai.corp'
    };
    this.maintenanceWindows.set(maint1.id, maint1);

    // Seed Customers
    const cust1: AdminCustomerRecord = {
      id: 'cust-01',
      email: 'ceo@enterprise-ai.corp',
      fullName: 'Chief Executive Officer',
      organizationId: 'org-enterprise-01',
      tenantId: 'tenant-prod-alpha',
      status: 'active',
      mfaEnabled: true,
      lastLoginAt: new Date().toISOString(),
      createdAt: new Date(Date.now() - 60 * 86400000).toISOString()
    };
    const cust2: AdminCustomerRecord = {
      id: 'cust-02',
      email: 'cto@enterprise-ai.corp',
      fullName: 'Chief Technology Officer',
      organizationId: 'org-enterprise-01',
      tenantId: 'tenant-prod-alpha',
      status: 'active',
      mfaEnabled: true,
      lastLoginAt: new Date(Date.now() - 3600000).toISOString(),
      createdAt: new Date(Date.now() - 40 * 86400000).toISOString()
    };
    this.customers.set(cust1.id, cust1);
    this.customers.set(cust2.id, cust2);

    // Seed Support Ticket
    const st1: AdminSupportTicket = {
      id: 'st-admin-01',
      ticketNumber: 'TICK-2026-001',
      organizationId: 'org-enterprise-01',
      submittedBy: 'ceo@enterprise-ai.corp',
      subject: 'Multi-Region SLA Validation Request',
      category: 'technical',
      priority: 'high',
      status: 'in_progress',
      assignedTo: 'Lead Platform Ops Engineer',
      internalNotes: ['Verified multi-region Cloud Run container failover parameters.'],
      messages: [
        { sender: 'ceo@enterprise-ai.corp', text: 'Please confirm failover readiness.', isInternal: false, timestamp: new Date(Date.now() - 86400000).toISOString() },
        { sender: 'ops@autonomous-ai.corp', text: 'High-availability cluster test scheduled.', isInternal: false, timestamp: new Date().toISOString() }
      ],
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.supportTickets.set(st1.id, st1);

    this.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'ADMIN_PLATFORM_INITIALIZED', 'system', 'sys-01', { status: 'OPERATIONAL' });
  }

  // Announcements
  public getAnnouncements(): SystemAnnouncement[] {
    return Array.from(this.announcements.values());
  }
  public saveAnnouncement(ann: SystemAnnouncement): SystemAnnouncement {
    this.announcements.set(ann.id, ann);
    return ann;
  }

  // Maintenance
  public getMaintenanceWindows(): MaintenanceWindow[] {
    return Array.from(this.maintenanceWindows.values());
  }
  public saveMaintenanceWindow(maint: MaintenanceWindow): MaintenanceWindow {
    this.maintenanceWindows.set(maint.id, maint);
    return maint;
  }

  // Customers
  public getCustomers(): AdminCustomerRecord[] {
    return Array.from(this.customers.values());
  }
  public saveCustomer(cust: AdminCustomerRecord): AdminCustomerRecord {
    this.customers.set(cust.id, cust);
    return cust;
  }

  // Support Tickets
  public getSupportTickets(): AdminSupportTicket[] {
    return Array.from(this.supportTickets.values());
  }
  public saveSupportTicket(ticket: AdminSupportTicket): AdminSupportTicket {
    ticket.updatedAt = new Date().toISOString();
    this.supportTickets.set(ticket.id, ticket);
    return ticket;
  }

  // Audit Logs
  public getAuditLogs(limit: number = 100): AdminAuditEntry[] {
    return this.auditLogs.slice(-limit).reverse();
  }
  public addAuditLog(operatorId: string, operatorEmail: string, action: string, targetType: AdminAuditEntry['targetType'], targetId: string, changes: Record<string, any>): AdminAuditEntry {
    const entry: AdminAuditEntry = {
      id: `aaudit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      operatorId,
      operatorEmail,
      action,
      targetType,
      targetId,
      changes,
      ipAddress: '10.240.0.1',
      timestamp: new Date().toISOString()
    };
    this.auditLogs.push(entry);
    return entry;
  }
}

export const adminDb = new AdminDatabase();
