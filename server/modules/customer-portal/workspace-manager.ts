/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Workspace Manager - Customer Workspace Self-Service
 */

import { portalDb, PortalWorkspace } from "./portal-db";

export class WorkspaceManager {
  public static getAllWorkspaces(orgId: string = 'org-enterprise-01'): PortalWorkspace[] {
    return portalDb.getWorkspaces(orgId);
  }

  public static createWorkspace(params: {
    organizationId?: string;
    name: string;
    description: string;
    region?: string;
  }): PortalWorkspace {
    const orgId = params.organizationId || 'org-enterprise-01';
    const wsId = `ws-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const ws: PortalWorkspace = {
      id: `pws-${Date.now()}`,
      workspaceId: wsId,
      organizationId: orgId,
      name: params.name,
      description: params.description || '',
      region: params.region || 'asia-southeast1',
      status: 'active',
      memberCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    portalDb.saveWorkspace(ws);
    portalDb.addActivity('SYSTEM', 'WORKSPACE_CREATED', { workspaceId: ws.workspaceId, name: ws.name });
    return ws;
  }

  public static updateWorkspace(wsId: string, updates: Partial<PortalWorkspace>): PortalWorkspace {
    const list = portalDb.getWorkspaces();
    const ws = list.find(w => w.workspaceId === wsId);
    if (!ws) throw new Error(`Workspace ${wsId} not found`);

    if (updates.name) ws.name = updates.name;
    if (updates.description) ws.description = updates.description;
    if (updates.status) ws.status = updates.status;

    portalDb.saveWorkspace(ws);
    portalDb.addActivity('SYSTEM', 'WORKSPACE_UPDATED', { workspaceId: ws.workspaceId, name: ws.name });
    return ws;
  }

  public static archiveWorkspace(wsId: string): PortalWorkspace {
    return this.updateWorkspace(wsId, { status: 'archived' });
  }
}
