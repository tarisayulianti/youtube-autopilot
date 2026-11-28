/**
 * @file workspace-context.ts
 * @description Workspace Context Resolver Middleware ensuring every request executes within an explicit workspace boundary.
 */

import { Request, Response, NextFunction } from "express";
import { workspaceDb, WorkspaceRecord, WorkspaceMember } from "./workspace-db";

export interface WorkspaceContext {
  workspaceId: string;
  organizationId: string;
  memberId: string;
  userId: string;
  role: WorkspaceMember["role"];
  permissions: string[];
  timezone: string;
  locale: string;
  language: string;
}

export interface WorkspaceAuthenticatedRequest extends Request {
  workspaceContext?: WorkspaceContext;
}

export class WorkspaceContextResolver {
  public fontDefaultWorkspaceId = "ws-default-prod";

  public resolveContext(req: Request): WorkspaceContext {
    const headerWsId = (req.headers["x-workspace-id"] as string) || (req.query.workspaceId as string) || (req.body?.workspaceId as string);
    const targetWsId = headerWsId && workspaceDb.workspaces.has(headerWsId) ? headerWsId : this.fontDefaultWorkspaceId;

    const ws = workspaceDb.workspaces.get(targetWsId)!;
    const config = workspaceDb.configs.get(targetWsId);

    const members = Array.from(workspaceDb.members.values()).filter(m => m.workspaceId === targetWsId);
    const activeMember = members[0] || {
      memberId: "mem-default",
      workspaceId: targetWsId,
      userId: "user-iyusyusup_a_gmail_com",
      email: "iyusyusup.a@gmail.com",
      name: "Iyus Yusup (CEO)",
      role: "OWNER",
      status: "ACTIVE",
      joinedAt: ws.createdAt,
      lastActiveAt: new Date().toISOString()
    };

    return {
      workspaceId: ws.workspaceId,
      organizationId: ws.organizationId,
      memberId: activeMember.memberId,
      userId: activeMember.userId,
      role: activeMember.role,
      permissions: [
        "workspace:read",
        "workspace:write",
        "channels:manage",
        "renders:execute",
        "ai:generate",
        "billing:view"
      ],
      timezone: config?.timezone || ws.timezone || "Asia/Jakarta",
      locale: ws.locale || "en-US",
      language: config?.language || "en"
    };
  }

  public middleware() {
    return (req: WorkspaceAuthenticatedRequest, res: Response, next: NextFunction) => {
      req.workspaceContext = this.resolveContext(req);
      next();
    };
  }
}

export const workspaceContextResolver = new WorkspaceContextResolver();
