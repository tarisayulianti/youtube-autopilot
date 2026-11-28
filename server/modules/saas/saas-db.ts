/**
 * SPRINT C9.1 — Enterprise SaaS Core Foundation
 * Database / In-Memory Store
 */

export type TenantType = 'single' | 'multi' | 'enterprise' | 'internal' | 'partner';
export type TenantStatus = 'active' | 'suspended' | 'provisioning' | 'archived';

export interface Department {
  id: string;
  name: string;
  code: string;
}

export interface Team {
  id: string;
  name: string;
  departmentId: string;
}

export interface OrganizationPolicy {
  dataRetentionDays: number;
  enforceMfa: boolean;
  allowedRegions: string[];
  maxTenants: number;
  maxWorkspacesPerTenant: number;
}

export interface Organization {
  id: string;
  name: string;
  code: string;
  departments: Department[];
  teams: Team[];
  policy: OrganizationPolicy;
  createdAt: string;
  updatedAt: string;
}

export interface Tenant {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  type: TenantType;
  status: TenantStatus;
  region: string;
  createdAt: string;
  updatedAt: string;
  metadata: Record<string, any>;
}

export interface BillingProfilePlaceholder {
  planId: string;
  status: 'active' | 'trialing' | 'past_due' | 'unpaid';
  tier: 'enterprise_suite' | 'pro' | 'starter' | 'custom';
  billingEmail: string;
  paymentMethodAttached: boolean;
}

export interface LicensePlaceholder {
  licenseKey: string;
  tier: string;
  issuedAt: string;
  expiresAt: string;
  maxUsers: number;
  maxWorkspaces: number;
  features: string[];
}

export interface ChannelConfig {
  id: string;
  name: string;
  type: 'youtube' | 'web' | 'social' | 'api' | 'internal';
  status: 'connected' | 'disconnected' | 'syncing';
}

export interface Workspace {
  id: string;
  tenantId: string;
  organizationId: string;
  departmentId: string;
  teamId: string;
  name: string;
  slug: string;
  channels: ChannelConfig[];
  status: 'active' | 'archived' | 'template' | 'cloned';
  region: string;
  billingProfile: BillingProfilePlaceholder;
  license: LicensePlaceholder;
  configuration: Record<string, any>;
  metadata: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  tenantId: string;
  organizationId: string;
  email: string;
  name: string;
  role: 'super_admin' | 'org_admin' | 'workspace_owner' | 'developer' | 'viewer';
  createdAt: string;
  status: 'active' | 'invited' | 'disabled';
}

export interface Invitation {
  id: string;
  tenantId: string;
  email: string;
  role: string;
  token: string;
  expiresAt: string;
  status: 'pending' | 'accepted' | 'expired';
}

export interface QuotaMetrics {
  storageBytes: number;
  renderMinutes: number;
  aiTokens: number;
  voiceMinutes: number;
  imageGenCount: number;
  videoUploadCount: number;
  knowledgeSizeBytes: number;
  graphNodeCount: number;
  apiCallsCount: number;
  workerSeconds: number;
}

export interface WorkspacePolicy {
  workspaceId: string;
  securityPolicy: {
    dataIsolation: 'strict_physical' | 'logical_tenant' | 'shared';
    ipWhitelist: string[];
    mfaRequired: boolean;
  };
  executionPolicy: {
    maxParallelJobs: number;
    timeoutSeconds: number;
    allowedEngines: string[];
  };
  quotaPolicy: {
    maxStorageGb: number;
    maxRenderMinutes: number;
    maxAiTokens: number;
    maxVoiceMinutes: number;
    maxImageGen: number;
    maxVideoUploads: number;
    maxKnowledgeMb: number;
    maxGraphNodes: number;
    maxApiCallsPerDay: number;
    maxWorkerHoursPerMonth: number;
  };
  retentionPolicy: {
    auditLogsDays: number;
    executionArtifactsDays: number;
  };
  publishingPolicy: {
    requireApproval: boolean;
    autoPublishAllowed: boolean;
  };
}

export interface WorkspaceUsage {
  workspaceId: string;
  daily: Record<string, QuotaMetrics>; // YYYY-MM-DD
  weekly: Record<string, QuotaMetrics>; // YYYY-Www
  monthly: Record<string, QuotaMetrics>; // YYYY-MM
  yearly: Record<string, QuotaMetrics>; // YYYY
  lifetime: QuotaMetrics;
}

export interface AuditLog {
  id: string;
  tenantId: string;
  organizationId: string;
  workspaceId: string;
  userId: string;
  action: string;
  resource: string;
  details: Record<string, any>;
  ip: string;
  version: number;
  timestamp: string;
}

class SaaSDatabase {
  private organizations: Map<string, Organization> = new Map();
  private tenants: Map<string, Tenant> = new Map();
  private workspaces: Map<string, Workspace> = new Map();
  private users: Map<string, User> = new Map();
  private invitations: Map<string, Invitation> = new Map();
  private policies: Map<string, WorkspacePolicy> = new Map();
  private usages: Map<string, WorkspaceUsage> = new Map();
  private auditLogs: AuditLog[] = [];

  constructor() {
    this.seedDefaultData();
  }

  private seedDefaultData() {
    const orgId = "org-enterprise-01";
    const tenantId = "tenant-prod-alpha";
    const ws1Id = "ws-hq-command";
    const ws2Id = "ws-growth-marketing";

    const defaultOrg: Organization = {
      id: orgId,
      name: "Global Enterprise AI Corp",
      code: "GEAI",
      departments: [
        { id: "dept-exec", name: "Executive & AI Leadership", code: "EXEC" },
        { id: "dept-eng", name: "Autonomous Engineering", code: "ENG" },
        { id: "dept-mktg", name: "Growth & Content Factory", code: "MKTG" }
      ],
      teams: [
        { id: "team-brain", name: "Company Brain Core", departmentId: "dept-exec" },
        { id: "team-ai-ops", name: "AI Agent Orchestration", departmentId: "dept-eng" },
        { id: "team-media", name: "Omnichannel Publishing", departmentId: "dept-mktg" }
      ],
      policy: {
        dataRetentionDays: 365,
        enforceMfa: true,
        allowedRegions: ["us-central1", "asia-southeast1", "europe-west1"],
        maxTenants: 10,
        maxWorkspacesPerTenant: 50
      },
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.organizations.set(orgId, defaultOrg);

    const defaultTenant: Tenant = {
      id: tenantId,
      organizationId: orgId,
      name: "Primary Enterprise Tenant",
      slug: "enterprise-alpha",
      type: "enterprise",
      status: "active",
      region: "asia-southeast1",
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
      metadata: { environment: "production", slaTier: "99.99%" }
    };
    this.tenants.set(tenantId, defaultTenant);

    const ws1: Workspace = {
      id: ws1Id,
      tenantId: tenantId,
      organizationId: orgId,
      departmentId: "dept-exec",
      teamId: "team-brain",
      name: "Main CEO Command Center",
      slug: "ceo-command",
      channels: [
        { id: "chan-hq-youtube", name: "Global YouTube Twin", type: "youtube", status: "connected" },
        { id: "chan-corp-web", name: "Corporate Portal", type: "web", status: "connected" }
      ],
      status: "active",
      region: "asia-southeast1",
      billingProfile: {
        planId: "plan-ent-unlimited",
        status: "active",
        tier: "enterprise_suite",
        billingEmail: "billing@enterprise-ai.corp",
        paymentMethodAttached: true
      },
      license: {
        licenseKey: "ENT-AIBRAIN-2026-X892",
        tier: "Enterprise Tier 1",
        issuedAt: new Date(Date.now() - 60 * 86400000).toISOString(),
        expiresAt: new Date(Date.now() + 300 * 86400000).toISOString(),
        maxUsers: 500,
        maxWorkspaces: 100,
        features: ["unlimited_agents", "autonomous_brain", "evolution_engine", "multi_region"]
      },
      configuration: { autoOptimize: true, debugMode: false },
      metadata: { priority: "high" },
      createdAt: new Date(Date.now() - 25 * 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    };

    const ws2: Workspace = {
      id: ws2Id,
      tenantId: tenantId,
      organizationId: orgId,
      departmentId: "dept-mktg",
      teamId: "team-media",
      name: "Content Factory & Media Lab",
      slug: "content-media-lab",
      channels: [
        { id: "chan-media-yt", name: "Tech Media Channel", type: "youtube", status: "connected" }
      ],
      status: "active",
      region: "us-central1",
      billingProfile: {
        planId: "plan-mktg-pro",
        status: "active",
        tier: "pro",
        billingEmail: "marketing@enterprise-ai.corp",
        paymentMethodAttached: true
      },
      license: {
        licenseKey: "PRO-MEDIA-2026-M411",
        tier: "Pro Media Tier",
        issuedAt: new Date(Date.now() - 40 * 86400000).toISOString(),
        expiresAt: new Date(Date.now() + 200 * 86400000).toISOString(),
        maxUsers: 50,
        maxWorkspaces: 10,
        features: ["content_factory", "video_render", "youtube_twin"]
      },
      configuration: { renderPreset: "4K_60FPS" },
      metadata: { focus: "viral_media" },
      createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.workspaces.set(ws1Id, ws1);
    this.workspaces.set(ws2Id, ws2);

    const superAdmin: User = {
      id: "usr-admin-01",
      tenantId: tenantId,
      organizationId: orgId,
      email: "ceo@enterprise-ai.corp",
      name: "Chief Executive Agent",
      role: "super_admin",
      status: "active",
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString()
    };
    this.users.set(superAdmin.id, superAdmin);

    const defaultMetrics: QuotaMetrics = {
      storageBytes: 128 * 1024 * 1024 * 1024, // 128 GB
      renderMinutes: 1420,
      aiTokens: 84500000,
      voiceMinutes: 320,
      imageGenCount: 480,
      videoUploadCount: 94,
      knowledgeSizeBytes: 450 * 1024 * 1024,
      graphNodeCount: 18500,
      apiCallsCount: 142000,
      workerSeconds: 86400 * 12
    };

    const policy1: WorkspacePolicy = {
      workspaceId: ws1Id,
      securityPolicy: {
        dataIsolation: 'strict_physical',
        ipWhitelist: ['10.0.0.0/8', '192.168.1.0/24'],
        mfaRequired: true
      },
      executionPolicy: {
        maxParallelJobs: 32,
        timeoutSeconds: 3600,
        allowedEngines: ['company-brain', 'evolution', 'decision', 'planner', 'agent-orchestrator']
      },
      quotaPolicy: {
        maxStorageGb: 1000,
        maxRenderMinutes: 10000,
        maxAiTokens: 500000000,
        maxVoiceMinutes: 5000,
        maxImageGen: 5000,
        maxVideoUploads: 1000,
        maxKnowledgeMb: 10000,
        maxGraphNodes: 250000,
        maxApiCallsPerDay: 1000000,
        maxWorkerHoursPerMonth: 2000
      },
      retentionPolicy: {
        auditLogsDays: 365,
        executionArtifactsDays: 90
      },
      publishingPolicy: {
        requireApproval: true,
        autoPublishAllowed: true
      }
    };
    this.policies.set(ws1Id, policy1);

    const todayStr = new Date().toISOString().split('T')[0];
    const monthStr = todayStr.substring(0, 7);
    const yearStr = todayStr.substring(0, 4);

    const usage1: WorkspaceUsage = {
      workspaceId: ws1Id,
      daily: { [todayStr]: defaultMetrics },
      weekly: { "2026-W31": defaultMetrics },
      monthly: { [monthStr]: defaultMetrics },
      yearly: { [yearStr]: defaultMetrics },
      lifetime: defaultMetrics
    };
    this.usages.set(ws1Id, usage1);

    this.auditLogs.push({
      id: "audit-001",
      tenantId,
      organizationId: orgId,
      workspaceId: ws1Id,
      userId: superAdmin.id,
      action: "SaaS Core Provisioned",
      resource: "Tenant / Organization",
      details: { tenant: defaultTenant.name, org: defaultOrg.name },
      ip: "127.0.0.1",
      version: 1,
      timestamp: new Date().toISOString()
    });
  }

  // Organizations
  public getOrganizations(): Organization[] {
    return Array.from(this.organizations.values());
  }
  public getOrganization(id: string): Organization | undefined {
    return this.organizations.get(id);
  }
  public saveOrganization(org: Organization): Organization {
    org.updatedAt = new Date().toISOString();
    this.organizations.set(org.id, org);
    return org;
  }

  // Tenants
  public getTenants(): Tenant[] {
    return Array.from(this.tenants.values());
  }
  public getTenant(id: string): Tenant | undefined {
    return this.tenants.get(id);
  }
  public saveTenant(tenant: Tenant): Tenant {
    tenant.updatedAt = new Date().toISOString();
    this.tenants.set(tenant.id, tenant);
    return tenant;
  }

  // Workspaces
  public getWorkspaces(tenantId?: string): Workspace[] {
    const list = Array.from(this.workspaces.values());
    if (tenantId) return list.filter(w => w.tenantId === tenantId);
    return list;
  }
  public getWorkspace(id: string): Workspace | undefined {
    return this.workspaces.get(id);
  }
  public saveWorkspace(ws: Workspace): Workspace {
    ws.updatedAt = new Date().toISOString();
    this.workspaces.set(ws.id, ws);
    return ws;
  }
  public deleteWorkspace(id: string): boolean {
    return this.workspaces.delete(id);
  }

  // Users & Invitations
  public getUsers(tenantId?: string): User[] {
    const list = Array.from(this.users.values());
    if (tenantId) return list.filter(u => u.tenantId === tenantId);
    return list;
  }
  public saveUser(user: User): User {
    this.users.set(user.id, user);
    return user;
  }

  // Policies
  public getPolicy(workspaceId: string): WorkspacePolicy | undefined {
    return this.policies.get(workspaceId);
  }
  public savePolicy(policy: WorkspacePolicy): WorkspacePolicy {
    this.policies.set(policy.workspaceId, policy);
    return policy;
  }

  // Usage
  public getUsage(workspaceId: string): WorkspaceUsage | undefined {
    return this.usages.get(workspaceId);
  }
  public saveUsage(usage: WorkspaceUsage): WorkspaceUsage {
    this.usages.set(usage.workspaceId, usage);
    return usage;
  }

  // Audit Logs
  public getAuditLogs(limit: number = 100): AuditLog[] {
    return this.auditLogs.slice(-limit).reverse();
  }
  public addAuditLog(log: Omit<AuditLog, 'id' | 'timestamp' | 'version'>): AuditLog {
    const fullLog: AuditLog = {
      ...log,
      id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      version: 1,
      timestamp: new Date().toISOString()
    };
    this.auditLogs.push(fullLog);
    return fullLog;
  }
}

export const saasDb = new SaaSDatabase();
