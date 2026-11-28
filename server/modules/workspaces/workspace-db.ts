/**
 * @file workspace-db.ts
 * @description Centralized Multi-Tenant Ledger for Organizations, Workspaces, Members, Channels, Quotas, & Configurations.
 */

export interface OrganizationRecord {
  organizationId: string;
  name: string;
  slug: string;
  billingProfile: {
    plan: "ENTERPRISE_CUSTOM" | "PRO_SCALE" | "STARTER";
    status: "ACTIVE" | "PAST_DUE" | "CANCELLED";
    paymentEmail: string;
  };
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceRecord {
  workspaceId: string;
  organizationId: string;
  slug: string;
  name: string;
  description: string;
  timezone: string;
  locale: string;
  region: string;
  status: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
  version: number;
}

export interface WorkspaceMember {
  memberId: string;
  workspaceId: string;
  userId: string;
  email: string;
  name: string;
  role: "OWNER" | "ADMIN" | "OPERATOR" | "ANALYST" | "VIEWER";
  status: "ACTIVE" | "INVITED" | "SUSPENDED";
  joinedAt: string;
  lastActiveAt: string;
}

export interface WorkspaceChannel {
  channelId: string;
  workspaceId: string;
  youtubeChannelId: string;
  title: string;
  customUrl: string;
  isPrimary: boolean;
  subscriberCount: number;
  status: "ACTIVE" | "DISCONNECTED" | "SUSPENDED";
  addedAt: string;
}

export interface WorkspaceConfig {
  workspaceId: string;
  timezone: string;
  language: string;
  currency: string;
  brandName: string;
  aiProvider: string;
  renderProvider: string;
  voiceProvider: string;
  retentionDays: number;
  autoPublish: boolean;
}

export interface WorkspaceQuota {
  workspaceId: string;
  storageMbUsed: number;
  storageMbLimit: number;
  monthlyRendersUsed: number;
  monthlyRendersLimit: number;
  monthlyAiTokensUsed: number;
  monthlyAiTokensLimit: number;
  apiCallsUsed: number;
  apiCallsLimit: number;
}

class WorkspaceDatabase {
  private static instance: WorkspaceDatabase;

  public organizations: Map<string, OrganizationRecord> = new Map();
  public workspaces: Map<string, WorkspaceRecord> = new Map();
  public members: Map<string, WorkspaceMember> = new Map();
  public channels: Map<string, WorkspaceChannel> = new Map();
  public configs: Map<string, WorkspaceConfig> = new Map();
  public quotas: Map<string, WorkspaceQuota> = new Map();

  private constructor() {
    this.seedDefaultWorkspace();
  }

  public static getInstance(): WorkspaceDatabase {
    if (!WorkspaceDatabase.instance) {
      WorkspaceDatabase.instance = new WorkspaceDatabase();
    }
    return WorkspaceDatabase.instance;
  }

  private seedDefaultWorkspace() {
    const defaultOrg: OrganizationRecord = {
      organizationId: "org-default-001",
      name: "Global Autonomous Enterprise",
      slug: "global-autonomous-enterprise",
      billingProfile: {
        plan: "ENTERPRISE_CUSTOM",
        status: "ACTIVE",
        paymentEmail: "iyusyusup.a@gmail.com"
      },
      ownerId: "user-iyusyusup_a_gmail_com",
      createdAt: new Date(Date.now() - 31536000000).toISOString(),
      updatedAt: new Date().toISOString()
    };

    const defaultWs: WorkspaceRecord = {
      workspaceId: "ws-default-prod",
      organizationId: "org-default-001",
      slug: "default-workspace",
      name: "Default Master Workspace",
      description: "Automatically provisioned master production workspace for existing channels and AI pipelines.",
      timezone: "Asia/Jakarta",
      locale: "en-US",
      region: "asia-southeast1",
      status: "ACTIVE",
      ownerId: "user-iyusyusup_a_gmail_com",
      createdAt: new Date(Date.now() - 31536000000).toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1
    };

    const member: WorkspaceMember = {
      memberId: "mem-001",
      workspaceId: defaultWs.workspaceId,
      userId: "user-iyusyusup_a_gmail_com",
      email: "iyusyusup.a@gmail.com",
      name: "Iyus Yusup (CEO)",
      role: "OWNER",
      status: "ACTIVE",
      joinedAt: defaultWs.createdAt,
      lastActiveAt: new Date().toISOString()
    };

    const primaryChannel: WorkspaceChannel = {
      channelId: "chan-001",
      workspaceId: defaultWs.workspaceId,
      youtubeChannelId: "UC_AUTONOMOUS_CEO_PROD",
      title: "Global Tech Automation Channel",
      customUrl: "@GlobalTechAutomation",
      isPrimary: true,
      subscriberCount: 124500,
      status: "ACTIVE",
      addedAt: defaultWs.createdAt
    };

    const config: WorkspaceConfig = {
      workspaceId: defaultWs.workspaceId,
      timezone: "Asia/Jakarta",
      language: "en",
      currency: "USD",
      brandName: "Autonomous CEO Engine",
      aiProvider: "Gemini 3.6 Flash",
      renderProvider: "Native FFmpeg HW",
      voiceProvider: "ElevenLabs Neural",
      retentionDays: 365,
      autoPublish: true
    };

    const quota: WorkspaceQuota = {
      workspaceId: defaultWs.workspaceId,
      storageMbUsed: 14800,
      storageMbLimit: 100000,
      monthlyRendersUsed: 142,
      monthlyRendersLimit: 1000,
      monthlyAiTokensUsed: 3800000,
      monthlyAiTokensLimit: 50000000,
      apiCallsUsed: 28400,
      apiCallsLimit: 500000
    };

    this.organizations.set(defaultOrg.organizationId, defaultOrg);
    this.workspaces.set(defaultWs.workspaceId, defaultWs);
    this.members.set(member.memberId, member);
    this.channels.set(primaryChannel.channelId, primaryChannel);
    this.configs.set(config.workspaceId, config);
    this.quotas.set(quota.workspaceId, quota);
  }
}

export const workspaceDb = WorkspaceDatabase.getInstance();
