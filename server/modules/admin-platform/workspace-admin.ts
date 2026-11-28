/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * Workspace Administration Module
 */

import { portalDb, PortalWorkspace } from "../customer-portal/portal-db";
import { adminDb } from "./admin-db";

export class WorkspaceAdminEngine {
  public static getAllWorkspaces(): PortalWorkspace[] {
    return portalDb.getWorkspaces();
  }

  public static createWorkspace(params: {
    organizationId: string;
    name: string;
    description: string;
    region?: string;
  }): PortalWorkspace {
    const wsId = `ws-admin-${Date.now()}`;
    const ws: PortalWorkspace = {
      id: `pws-${Date.now()}`,
      workspaceId: wsId,
      organizationId: params.organizationId,
      name: params.name,
      description: params.description || '',
      region: params.region || 'asia-southeast1',
      status: 'active',
      memberCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    portalDb.saveWorkspace(ws);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'WORKSPACE_ADMIN_CREATED', 'workspace', ws.workspaceId, { name: ws.name });
    return ws;
  }

  public static freezeWorkspace(wsId: string): PortalWorkspace {
    const list = portalDb.getWorkspaces();
    const ws = list.find(w => w.workspaceId === wsId || w.id === wsId);
    if (!ws) throw new Error(`Workspace ${wsId} not found`);

    ws.status = 'archived';
    portalDb.saveWorkspace(ws);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'WORKSPACE_ADMIN_FROZEN', 'workspace', wsId, {});
    return ws;
  }

  public static reactivateWorkspace(wsId: string): PortalWorkspace {
    const list = portalDb.getWorkspaces();
    const ws = list.find(w => w.workspaceId === wsId || w.id === wsId);
    if (!ws) throw new Error(`Workspace ${wsId} not found`);

    ws.status = 'active';
    portalDb.saveWorkspace(ws);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'WORKSPACE_ADMIN_REACTIVATED', 'workspace', wsId, {});
    return ws;
  }
}
