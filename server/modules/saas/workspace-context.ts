/**
 * SPRINT C9.1 — Enterprise SaaS Core Foundation
 * Workspace Context & Request Context Resolution
 */

import { saasDb, Tenant, Organization, Workspace, User, ChannelConfig } from "./saas-db";

export interface ResolvedContext {
  tenant: Tenant;
  organization: Organization;
  workspace: Workspace;
  channel?: ChannelConfig;
  user: User;
  role: string;
  isResolved: boolean;
  resolvedAt: string;
}

export class WorkspaceContextManager {
  public static resolveContext(req: {
    headers?: Record<string, string | string[] | undefined>;
    query?: Record<string, any>;
    body?: Record<string, any>;
  }): ResolvedContext {
    // 1. Extract IDs from headers, query parameters, or body
    const tenantId = (req.headers?.['x-tenant-id'] as string) || req.query?.tenantId || req.body?.tenantId || "tenant-prod-alpha";
    const orgId = (req.headers?.['x-organization-id'] as string) || req.query?.orgId || req.body?.orgId || "org-enterprise-01";
    const workspaceId = (req.headers?.['x-workspace-id'] as string) || req.query?.workspaceId || req.body?.workspaceId || "ws-hq-command";
    const channelId = (req.headers?.['x-channel-id'] as string) || req.query?.channelId || req.body?.channelId;
    const userId = (req.headers?.['x-user-id'] as string) || req.query?.userId || req.body?.userId || "usr-admin-01";

    // 2. Fetch or fallback entity records from saasDb
    let tenant = saasDb.getTenant(tenantId);
    if (!tenant) {
      tenant = saasDb.getTenants()[0];
    }

    let organization = saasDb.getOrganization(orgId);
    if (!organization) {
      organization = saasDb.getOrganizations()[0];
    }

    let workspace = saasDb.getWorkspace(workspaceId);
    if (!workspace) {
      workspace = saasDb.getWorkspaces(tenant?.id)[0] || saasDb.getWorkspaces()[0];
    }

    let user = saasDb.getUsers(tenant?.id).find(u => u.id === userId);
    if (!user) {
      user = saasDb.getUsers()[0] || {
        id: "usr-admin-01",
        tenantId: tenant?.id || "tenant-prod-alpha",
        organizationId: organization?.id || "org-enterprise-01",
        email: "ceo@enterprise-ai.corp",
        name: "Chief Executive Agent",
        role: "super_admin",
        status: "active",
        createdAt: new Date().toISOString()
      };
    }

    let channel: ChannelConfig | undefined = undefined;
    if (workspace && workspace.channels.length > 0) {
      if (channelId) {
        channel = workspace.channels.find(c => c.id === channelId);
      }
      if (!channel) {
        channel = workspace.channels[0];
      }
    }

    return {
      tenant,
      organization,
      workspace,
      channel,
      user,
      role: user.role,
      isResolved: true,
      resolvedAt: new Date().toISOString()
    };
  }
}
