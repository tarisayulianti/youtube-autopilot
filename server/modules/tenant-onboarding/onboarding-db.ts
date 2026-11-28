/**
 * SPRINT C9.7 — Enterprise Tenant Onboarding & Lifecycle Provisioning Platform
 * Tenant Onboarding Database & Memory Store
 */

export interface TenantRecord {
  id: string;
  name: string;
  domain: string;
  customDomain?: string;
  customDomainVerified: boolean;
  sslIssued: boolean;
  deploymentModel: 'shared' | 'dedicated' | 'private_cloud' | 'hybrid' | 'on_prem';
  status: 'provisioning' | 'active' | 'suspended' | 'archived' | 'cloned';
  organizationId: string;
  workspaceIds: string[];
  ssoProvider?: 'google' | 'entra_id' | 'okta' | 'ping' | 'auth0' | 'saml';
  ssoConfigured: boolean;
  aiEngineBootstrapped: boolean;
  knowledgeGraphBootstrapped: boolean;
  assignedRoles: string[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceProvisionRecord {
  id: string;
  tenantId: string;
  name: string;
  slug: string;
  region: string;
  status: 'active' | 'archived';
  createdAt: string;
}

export interface OnboardingAuditRecord {
  id: string;
  tenantId: string;
  action: string;
  actor: string;
  details: string;
  timestamp: string;
}

export class OnboardingDatabase {
  private tenants: Map<string, TenantRecord> = new Map();
  private workspaces: Map<string, WorkspaceProvisionRecord> = new Map();
  private auditLogs: OnboardingAuditRecord[] = [];

  constructor() {
    this.seedDefaults();
  }

  private seedDefaults() {
    const t1: TenantRecord = {
      id: 'tenant-enterprise-001',
      name: 'Acme Global Corp',
      domain: 'acme.autonomousceo.ai',
      customDomain: 'ceo.acmeglobal.com',
      customDomainVerified: true,
      sslIssued: true,
      deploymentModel: 'dedicated',
      status: 'active',
      organizationId: 'org-acme-global',
      workspaceIds: ['ws-acme-prod-01', 'ws-acme-staging-01'],
      ssoProvider: 'entra_id',
      ssoConfigured: true,
      aiEngineBootstrapped: true,
      knowledgeGraphBootstrapped: true,
      assignedRoles: ['CEO', 'COO', 'CTO', 'CMO', 'CFO', 'CSO', 'SRE'],
      createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.tenants.set(t1.id, t1);

    const ws1: WorkspaceProvisionRecord = {
      id: 'ws-acme-prod-01',
      tenantId: 'tenant-enterprise-001',
      name: 'Acme Production HQ Workspace',
      slug: 'acme-prod-hq',
      region: 'asia-southeast1',
      status: 'active',
      createdAt: new Date(Date.now() - 86400000 * 30).toISOString()
    };

    this.workspaces.set(ws1.id, ws1);

    this.auditLogs.push({
      id: 'audit-001',
      tenantId: 'tenant-enterprise-001',
      action: 'TENANT_PROVISIONED',
      actor: 'Automated Onboarding Orchestrator',
      details: 'Tenant successfully provisioned with dedicated deployment model and 14 executive AI agents.',
      timestamp: new Date(Date.now() - 86400000 * 30).toISOString()
    });
  }

  public getTenants(): TenantRecord[] {
    return Array.from(this.tenants.values());
  }

  public getTenant(id: string): TenantRecord | undefined {
    return this.tenants.get(id);
  }

  public saveTenant(tenant: TenantRecord): TenantRecord {
    this.tenants.set(tenant.id, tenant);
    return tenant;
  }

  public deleteTenant(id: string): boolean {
    return this.tenants.delete(id);
  }

  public getWorkspaces(tenantId?: string): WorkspaceProvisionRecord[] {
    const all = Array.from(this.workspaces.values());
    if (tenantId) return all.filter((w) => w.tenantId === tenantId);
    return all;
  }

  public saveWorkspace(ws: WorkspaceProvisionRecord): WorkspaceProvisionRecord {
    this.workspaces.set(ws.id, ws);
    return ws;
  }

  public logAudit(tenantId: string, action: string, details: string, actor: string = 'System Provisioner'): OnboardingAuditRecord {
    const rec: OnboardingAuditRecord = {
      id: `audit-${Date.now().toString(36)}`,
      tenantId,
      action,
      actor,
      details,
      timestamp: new Date().toISOString()
    };
    this.auditLogs.unshift(rec);
    return rec;
  }

  public getAuditLogs(tenantId?: string): OnboardingAuditRecord[] {
    if (tenantId) return this.auditLogs.filter((l) => l.tenantId === tenantId);
    return this.auditLogs;
  }
}

export const onboardingDb = new OnboardingDatabase();
