/**
 * @file organization-db.ts
 * @description Centralized Enterprise Collaboration Ledger for Organizations, Departments, Teams, Projects, Approvals, Activities, Notifications, & Presence.
 */

export interface EnterpriseOrganizationRecord {
  organizationId: string;
  name: string;
  ownerId: string;
  billingPlan: "STARTER" | "PRO_SCALE" | "ENTERPRISE_CUSTOM";
  industry: string;
  region: string;
  timezone: string;
  status: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
  createdAt: string;
  updatedAt: string;
}

export interface DepartmentRecord {
  departmentId: string;
  organizationId: string;
  name: string;
  slug: string;
  description: string;
  headUserId: string;
  status: "ACTIVE" | "ARCHIVED";
  createdAt: string;
  updatedAt: string;
}

export interface TeamRecord {
  teamId: string;
  departmentId: string;
  organizationId: string;
  name: string;
  slug: string;
  leadUserId: string;
  members: string[]; // userIds
  status: "ACTIVE" | "ARCHIVED";
  createdAt: string;
  updatedAt: string;
}

export interface ProjectRecord {
  projectId: string;
  teamId: string;
  organizationId: string;
  name: string;
  description: string;
  workspaceIds: string[];
  channelIds: string[];
  objectives: string[];
  status: "PLANNING" | "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  budgetUsd: number;
  deadline: string;
  progressPct: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalRequest {
  approvalId: string;
  organizationId: string;
  departmentId: string;
  teamId: string;
  projectId: string;
  workspaceId: string;
  channelId: string;
  title: string;
  type: "PUBLISHING" | "THUMBNAIL" | "TITLE" | "STRATEGY" | "EXECUTIVE";
  requestedByUserId: string;
  approverUserIds: string[];
  mode: "SINGLE" | "MULTI" | "SEQUENTIAL" | "PARALLEL" | "EMERGENCY" | "AUTO";
  status: "DRAFT" | "REVIEW" | "APPROVED" | "REJECTED" | "REVISION" | "PUBLISHED" | "ARCHIVED";
  ceoOverride: boolean;
  comments: { userId: string; text: string; timestamp: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface ActivityRecord {
  activityId: string;
  organizationId: string;
  departmentId?: string;
  teamId?: string;
  projectId?: string;
  workspaceId?: string;
  channelId?: string;
  userId: string;
  userName: string;
  action: string;
  category: "WORKSPACE" | "CHANNEL" | "PUBLISHING" | "RENDER" | "DECISION" | "EXECUTIVE" | "SECURITY" | "OPERATIONS";
  details: string;
  timestamp: string;
}

export interface NotificationRecord {
  notificationId: string;
  organizationId: string;
  recipientUserId: string;
  title: string;
  message: string;
  type: "APPROVAL_REQUEST" | "PUBLISHING_COMPLETED" | "RENDER_COMPLETED" | "INCIDENT" | "MAINTENANCE" | "SECURITY_ALERT" | "BUSINESS_ALERT" | "EXECUTIVE_ALERT";
  status: "UNREAD" | "READ" | "ARCHIVED";
  createdAt: string;
}

export interface PresenceRecord {
  userId: string;
  userName: string;
  teamId: string;
  status: "ONLINE" | "OFFLINE" | "IDLE" | "BUSY" | "EDITING" | "REVIEWING" | "PUBLISHING" | "RENDERING" | "TYPING";
  activeScope?: {
    workspaceId?: string;
    channelId?: string;
    projectId?: string;
  };
  lastSeenAt: string;
}

class CollaborationDatabase {
  private static instance: CollaborationDatabase;

  public organizations: Map<string, EnterpriseOrganizationRecord> = new Map();
  public departments: Map<string, DepartmentRecord> = new Map();
  public teams: Map<string, TeamRecord> = new Map();
  public projects: Map<string, ProjectRecord> = new Map();
  public approvals: Map<string, ApprovalRequest> = new Map();
  public activities: ActivityRecord[] = [];
  public notifications: Map<string, NotificationRecord> = new Map();
  public presence: Map<string, PresenceRecord> = new Map();

  private constructor() {
    this.seedDefaultHierarchy();
  }

  public static getInstance(): CollaborationDatabase {
    if (!CollaborationDatabase.instance) {
      CollaborationDatabase.instance = new CollaborationDatabase();
    }
    return CollaborationDatabase.instance;
  }

  private seedDefaultHierarchy() {
    const org: EnterpriseOrganizationRecord = {
      organizationId: "org-default-001",
      name: "Global Autonomous Enterprise",
      ownerId: "user-iyusyusup_a_gmail_com",
      billingPlan: "ENTERPRISE_CUSTOM",
      industry: "AI Media Automation",
      region: "asia-southeast1",
      timezone: "Asia/Jakarta",
      status: "ACTIVE",
      createdAt: new Date(Date.now() - 31536000000).toISOString(),
      updatedAt: new Date().toISOString()
    };

    const dept: DepartmentRecord = {
      departmentId: "dept-media-001",
      organizationId: org.organizationId,
      name: "Autonomous Media Operations",
      slug: "autonomous-media-ops",
      description: "Core AI content production, rendering, and YouTube publishing department",
      headUserId: org.ownerId,
      status: "ACTIVE",
      createdAt: org.createdAt,
      updatedAt: new Date().toISOString()
    };

    const team: TeamRecord = {
      teamId: "team-tech-content",
      departmentId: dept.departmentId,
      organizationId: org.organizationId,
      name: "Global Tech Content Team",
      slug: "global-tech-content",
      leadUserId: org.ownerId,
      members: [org.ownerId, "user-operator-1", "user-analyst-1"],
      status: "ACTIVE",
      createdAt: org.createdAt,
      updatedAt: new Date().toISOString()
    };

    const project: ProjectRecord = {
      projectId: "proj-youtube-scaling",
      teamId: team.teamId,
      organizationId: org.organizationId,
      name: "Q3 YouTube Channel Scaling",
      description: "Expand AI channel portfolio and scale daily video publication output",
      workspaceIds: ["ws-default-prod"],
      channelIds: ["chan-master-001"],
      objectives: ["Reach 250k subscribers", "Maintain 8.5% CTR", "Achieve $15,000 monthly revenue"],
      status: "ACTIVE",
      priority: "CRITICAL",
      budgetUsd: 50000,
      deadline: "2026-09-30T23:59:59.000Z",
      progressPct: 68,
      createdAt: org.createdAt,
      updatedAt: new Date().toISOString()
    };

    const approval: ApprovalRequest = {
      approvalId: "app-001",
      organizationId: org.organizationId,
      departmentId: dept.departmentId,
      teamId: team.teamId,
      projectId: project.projectId,
      workspaceId: "ws-default-prod",
      channelId: "chan-master-001",
      title: "Publish Video: 'AI Breakthroughs in 2026'",
      type: "PUBLISHING",
      requestedByUserId: "user-operator-1",
      approverUserIds: [org.ownerId],
      mode: "SINGLE",
      status: "APPROVED",
      ceoOverride: false,
      comments: [{ userId: org.ownerId, text: "Approved for immediate automated distribution.", timestamp: new Date().toISOString() }],
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date().toISOString()
    };

    const notification: NotificationRecord = {
      notificationId: "notif-001",
      organizationId: org.organizationId,
      recipientUserId: org.ownerId,
      title: "Publishing Approval Requested",
      message: "Video 'AI Breakthroughs in 2026' requires executive publishing signoff.",
      type: "APPROVAL_REQUEST",
      status: "READ",
      createdAt: new Date(Date.now() - 3600000).toISOString()
    };

    const userPresence: PresenceRecord = {
      userId: org.ownerId,
      userName: "Iyus Yusup (CEO)",
      teamId: team.teamId,
      status: "ONLINE",
      activeScope: {
        workspaceId: "ws-default-prod",
        channelId: "chan-master-001",
        projectId: project.projectId
      },
      lastSeenAt: new Date().toISOString()
    };

    this.organizations.set(org.organizationId, org);
    this.departments.set(dept.departmentId, dept);
    this.teams.set(team.teamId, team);
    this.projects.set(project.projectId, project);
    this.approvals.set(approval.approvalId, approval);
    this.notifications.set(notification.notificationId, notification);
    this.presence.set(userPresence.userId, userPresence);

    this.activities.push({
      activityId: "act-001",
      organizationId: org.organizationId,
      departmentId: dept.departmentId,
      teamId: team.teamId,
      projectId: project.projectId,
      workspaceId: "ws-default-prod",
      channelId: "chan-master-001",
      userId: org.ownerId,
      userName: "Iyus Yusup (CEO)",
      action: "EXECUTIVE_APPROVAL",
      category: "EXECUTIVE",
      details: "Approved video publication 'AI Breakthroughs in 2026'",
      timestamp: new Date().toISOString()
    });
  }
}

export const collaborationDb = CollaborationDatabase.getInstance();
