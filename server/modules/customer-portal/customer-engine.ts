/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Master Customer Engine - Facade & Orchestration
 */

import { ProfileEngine } from "./profile-engine";
import { OrganizationProfileEngine } from "./organization-profile";
import { WorkspaceManager } from "./workspace-manager";
import { ChannelManager } from "./channel-manager";
import { MemberManager } from "./member-manager";
import { InvitationEngine } from "./invitation-engine";
import { NotificationCenter } from "./notification-center";
import { ActivityHistoryEngine } from "./activity-history";
import { SupportEngine } from "./support-engine";
import { SettingsEngine } from "./settings-engine";

export class CustomerEngine {
  public static getOverview(orgId: string = 'org-enterprise-01') {
    const profile = ProfileEngine.getProfile();
    const orgProfile = OrganizationProfileEngine.getOrgProfile(orgId);
    const workspaces = WorkspaceManager.getAllWorkspaces(orgId);
    const channels = ChannelManager.getAllChannels();
    const members = MemberManager.getAllMembers(orgId);
    const invitations = InvitationEngine.getAllInvitations(orgId);
    const notifications = NotificationCenter.getNotifications(orgId);
    const recentActivity = ActivityHistoryEngine.getLogs(10);
    const supportTickets = SupportEngine.getAllTickets(orgId);

    return {
      profile,
      organization: orgProfile,
      workspaces,
      channels,
      members,
      invitations,
      notifications,
      recentActivity,
      supportTickets
    };
  }
}
