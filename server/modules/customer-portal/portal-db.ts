/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Portal Database & Persistence Layer
 */

export interface CustomerProfile {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone?: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  avatarUrl?: string;
  timezone: string;
  language: string;
  twoFactorEnabled: boolean;
  apiTokens: ApiToken[];
  createdAt: string;
  updatedAt: string;
}

export interface ApiToken {
  id: string;
  name: string;
  tokenKey: string;
  scopes: string[];
  lastUsedAt?: string;
  createdAt: string;
  expiresAt: string;
}

export interface CustomerOrganizationProfile {
  id: string;
  organizationId: string;
  companyName: string;
  brandName: string;
  logoUrl?: string;
  timezone: string;
  language: string;
  region: string;
  aiDefaults: {
    modelPreference: string;
    creativityTemperature: number;
    autoCategorization: boolean;
  };
  publishingDefaults: {
    autoApprovalRequired: boolean;
    defaultScheduleTime: string;
  };
  securityDefaults: {
    mfaEnforced: boolean;
    allowedIpRanges: string[];
    sessionTimeoutMinutes: number;
  };
  updatedAt: string;
}

export interface PortalWorkspace {
  id: string;
  workspaceId: string;
  organizationId: string;
  name: string;
  description: string;
  region: string;
  status: 'active' | 'archived' | 'suspended';
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PortalChannel {
  id: string;
  workspaceId: string;
  name: string;
  platform: 'youtube' | 'tiktok' | 'instagram' | 'x' | 'linkedin' | 'facebook' | 'custom';
  status: 'connected' | 'disconnected' | 'archived' | 'error';
  isPrimary: boolean;
  publishingStatus: 'active' | 'paused' | 'throttled';
  connectedAt: string;
  lastSyncAt: string;
}

export interface PortalMember {
  id: string;
  organizationId: string;
  userId: string;
  fullName: string;
  email: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  status: 'active' | 'suspended' | 'invited';
  assignedWorkspaces: string[];
  joinedAt: string;
}

export interface PortalInvitation {
  id: string;
  organizationId: string;
  email: string;
  role: 'admin' | 'member' | 'viewer';
  invitedBy: string;
  status: 'pending' | 'accepted' | 'expired' | 'cancelled';
  token: string;
  createdAt: string;
  expiresAt: string;
}

export interface PortalNotification {
  id: string;
  organizationId: string;
  userId?: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  channel: 'in_app' | 'email' | 'webhook' | 'push';
  isRead: boolean;
  createdAt: string;
}

export interface PortalActivityLog {
  id: string;
  organizationId: string;
  actor: string;
  action: string;
  details: Record<string, any>;
  timestamp: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  organizationId: string;
  submittedBy: string;
  subject: string;
  category: 'bug' | 'feature_request' | 'billing' | 'technical' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  messages: Array<{
    sender: string;
    text: string;
    timestamp: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

class PortalDatabase {
  private profiles: Map<string, CustomerProfile> = new Map();
  private orgProfiles: Map<string, CustomerOrganizationProfile> = new Map();
  private workspaces: Map<string, PortalWorkspace> = new Map();
  private channels: Map<string, PortalChannel> = new Map();
  private members: Map<string, PortalMember> = new Map();
  private invitations: Map<string, PortalInvitation> = new Map();
  private notifications: PortalNotification[] = [];
  private activityHistory: PortalActivityLog[] = [];
  private supportTickets: Map<string, SupportTicket> = new Map();

  constructor() {
    this.seedDefaults();
  }

  private seedDefaults() {
    // Default User Profile
    const profile: CustomerProfile = {
      id: 'prof-ceo-01',
      userId: 'usr-admin-01',
      fullName: 'Chief Executive Officer',
      email: 'ceo@enterprise-ai.corp',
      phone: '+1-800-555-0199',
      role: 'owner',
      timezone: 'America/New_York',
      language: 'en-US',
      twoFactorEnabled: true,
      apiTokens: [
        {
          id: 'tok-01',
          name: 'Primary HQ Automation Token',
          tokenKey: 'ptok_live_9821389102381203',
          scopes: ['all_read', 'workflow_execute', 'brain_query'],
          createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
          expiresAt: new Date(Date.now() + 335 * 86400000).toISOString(),
          lastUsedAt: new Date().toISOString()
        }
      ],
      createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.profiles.set(profile.id, profile);

    // Default Org Profile
    const orgProf: CustomerOrganizationProfile = {
      id: 'orgprof-01',
      organizationId: 'org-enterprise-01',
      companyName: 'Global AI Enterprise Corp',
      brandName: 'Autonomous CEO',
      timezone: 'UTC',
      language: 'en-US',
      region: 'asia-southeast1',
      aiDefaults: {
        modelPreference: 'gemini-2.5-pro',
        creativityTemperature: 0.7,
        autoCategorization: true
      },
      publishingDefaults: {
        autoApprovalRequired: false,
        defaultScheduleTime: '09:00 UTC'
      },
      securityDefaults: {
        mfaEnforced: true,
        allowedIpRanges: ['10.0.0.0/8', '192.168.1.0/24'],
        sessionTimeoutMinutes: 60
      },
      updatedAt: new Date().toISOString()
    };
    this.orgProfiles.set(orgProf.organizationId, orgProf);

    // Default Workspaces
    const ws1: PortalWorkspace = {
      id: 'pws-01',
      workspaceId: 'ws-hq-command',
      organizationId: 'org-enterprise-01',
      name: 'HQ Command Center',
      description: 'Primary executive governance and strategy cockpit',
      region: 'asia-southeast1',
      status: 'active',
      memberCount: 5,
      createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    };
    const ws2: PortalWorkspace = {
      id: 'pws-02',
      workspaceId: 'ws-growth-marketing',
      organizationId: 'org-enterprise-01',
      name: 'Content Factory & Media Lab',
      description: 'Multi-channel automated marketing and audience growth engine',
      region: 'us-central1',
      status: 'active',
      memberCount: 8,
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.workspaces.set(ws1.workspaceId, ws1);
    this.workspaces.set(ws2.workspaceId, ws2);

    // Default Channels
    const ch1: PortalChannel = {
      id: 'pch-01',
      workspaceId: 'ws-hq-command',
      name: 'Corporate YouTube Official',
      platform: 'youtube',
      status: 'connected',
      isPrimary: true,
      publishingStatus: 'active',
      connectedAt: new Date(Date.now() - 45 * 86400000).toISOString(),
      lastSyncAt: new Date().toISOString()
    };
    const ch2: PortalChannel = {
      id: 'pch-02',
      workspaceId: 'ws-growth-marketing',
      name: 'TikTok Growth Channel',
      platform: 'tiktok',
      status: 'connected',
      isPrimary: false,
      publishingStatus: 'active',
      connectedAt: new Date(Date.now() - 20 * 86400000).toISOString(),
      lastSyncAt: new Date().toISOString()
    };
    this.channels.set(ch1.id, ch1);
    this.channels.set(ch2.id, ch2);

    // Default Members
    const mem1: PortalMember = {
      id: 'pmem-01',
      organizationId: 'org-enterprise-01',
      userId: 'usr-admin-01',
      fullName: 'Chief Executive Officer',
      email: 'ceo@enterprise-ai.corp',
      role: 'owner',
      status: 'active',
      assignedWorkspaces: ['ws-hq-command', 'ws-growth-marketing'],
      joinedAt: new Date(Date.now() - 60 * 86400000).toISOString()
    };
    const mem2: PortalMember = {
      id: 'pmem-02',
      organizationId: 'org-enterprise-01',
      userId: 'usr-cto-02',
      fullName: 'Chief Technology Officer',
      email: 'cto@enterprise-ai.corp',
      role: 'admin',
      status: 'active',
      assignedWorkspaces: ['ws-hq-command'],
      joinedAt: new Date(Date.now() - 40 * 86400000).toISOString()
    };
    this.members.set(mem1.id, mem1);
    this.members.set(mem2.id, mem2);

    // Default Notifications
    this.notifications.push({
      id: 'notif-01',
      organizationId: 'org-enterprise-01',
      title: 'Portal Operational',
      message: 'Self-service Customer Portal initialization complete.',
      type: 'success',
      channel: 'in_app',
      isRead: false,
      createdAt: new Date().toISOString()
    });

    // Default Support Ticket
    const ticket1: SupportTicket = {
      id: 'st-01',
      ticketNumber: 'TICK-2026-001',
      organizationId: 'org-enterprise-01',
      submittedBy: 'ceo@enterprise-ai.corp',
      subject: 'Multi-Region High Availability Configuration',
      category: 'technical',
      priority: 'medium',
      status: 'resolved',
      messages: [
        { sender: 'ceo@enterprise-ai.corp', text: 'Requesting SLA check for secondary region failover.', timestamp: new Date(Date.now() - 86400000).toISOString() },
        { sender: 'support@autonomous-ai.corp', text: 'Multi-region failover verified in region us-central1.', timestamp: new Date().toISOString() }
      ],
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.supportTickets.set(ticket1.id, ticket1);

    this.addActivity('SYSTEM', 'CUSTOMER_PORTAL_INITIALIZED', { status: 'Self-Service Portal Ready' });
  }

  // Profile
  public getProfile(id: string = 'prof-ceo-01'): CustomerProfile | undefined {
    return this.profiles.get(id);
  }
  public saveProfile(prof: CustomerProfile): CustomerProfile {
    prof.updatedAt = new Date().toISOString();
    this.profiles.set(prof.id, prof);
    return prof;
  }

  // Org Profile
  public getOrgProfile(orgId: string = 'org-enterprise-01'): CustomerOrganizationProfile | undefined {
    return this.orgProfiles.get(orgId);
  }
  public saveOrgProfile(orgProf: CustomerOrganizationProfile): CustomerOrganizationProfile {
    orgProf.updatedAt = new Date().toISOString();
    this.orgProfiles.set(orgProf.organizationId, orgProf);
    return orgProf;
  }

  // Workspaces
  public getWorkspaces(orgId: string = 'org-enterprise-01'): PortalWorkspace[] {
    return Array.from(this.workspaces.values()).filter(w => w.organizationId === orgId);
  }
  public saveWorkspace(ws: PortalWorkspace): PortalWorkspace {
    ws.updatedAt = new Date().toISOString();
    this.workspaces.set(ws.workspaceId, ws);
    return ws;
  }

  // Channels
  public getChannels(wsId?: string): PortalChannel[] {
    const list = Array.from(this.channels.values());
    if (wsId) return list.filter(c => c.workspaceId === wsId);
    return list;
  }
  public saveChannel(ch: PortalChannel): PortalChannel {
    this.channels.set(ch.id, ch);
    return ch;
  }

  // Members
  public getMembers(orgId: string = 'org-enterprise-01'): PortalMember[] {
    return Array.from(this.members.values()).filter(m => m.organizationId === orgId);
  }
  public saveMember(m: PortalMember): PortalMember {
    this.members.set(m.id, m);
    return m;
  }

  // Invitations
  public getInvitations(orgId: string = 'org-enterprise-01'): PortalInvitation[] {
    return Array.from(this.invitations.values()).filter(i => i.organizationId === orgId);
  }
  public saveInvitation(inv: PortalInvitation): PortalInvitation {
    this.invitations.set(inv.id, inv);
    return inv;
  }

  // Notifications
  public getNotifications(orgId: string = 'org-enterprise-01'): PortalNotification[] {
    return this.notifications.filter(n => n.organizationId === orgId);
  }
  public addNotification(notif: PortalNotification): PortalNotification {
    this.notifications.push(notif);
    return notif;
  }

  // Support
  public getSupportTickets(orgId: string = 'org-enterprise-01'): SupportTicket[] {
    return Array.from(this.supportTickets.values()).filter(t => t.organizationId === orgId);
  }
  public saveSupportTicket(ticket: SupportTicket): SupportTicket {
    ticket.updatedAt = new Date().toISOString();
    this.supportTickets.set(ticket.id, ticket);
    return ticket;
  }

  // Activity History
  public getActivityHistory(limit: number = 100): PortalActivityLog[] {
    return this.activityHistory.slice(-limit).reverse();
  }
  public addActivity(actor: string, action: string, details: Record<string, any>): PortalActivityLog {
    const log: PortalActivityLog = {
      id: `pact-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      organizationId: 'org-enterprise-01',
      actor,
      action,
      details,
      timestamp: new Date().toISOString()
    };
    this.activityHistory.push(log);
    return log;
  }
}

export const portalDb = new PortalDatabase();
