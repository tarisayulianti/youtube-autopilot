/**
 * @file member-engine.ts
 * @description Workspace Member Engine managing team invites, roles, RBAC permissions, & activity auditing.
 */

import { workspaceDb, WorkspaceMember } from "./workspace-db";

class MemberEngine {
  private static instance: MemberEngine;

  private constructor() {}

  public static getInstance(): MemberEngine {
    if (!MemberEngine.instance) {
      MemberEngine.instance = new MemberEngine();
    }
    return MemberEngine.instance;
  }

  public getWorkspaceMembers(workspaceId: string): WorkspaceMember[] {
    return Array.from(workspaceDb.members.values()).filter(m => m.workspaceId === workspaceId);
  }

  public inviteMember(
    workspaceId: string,
    email: string,
    name: string,
    role: WorkspaceMember["role"] = "OPERATOR"
  ): WorkspaceMember {
    const memberId = `mem-${Date.now()}`;
    const userId = `user-${email.replace(/[^a-zA-Z0-9]/g, "_")}`;

    const newMember: WorkspaceMember = {
      memberId,
      workspaceId,
      userId,
      email,
      name,
      role,
      status: "INVITED",
      joinedAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString()
    };

    workspaceDb.members.set(memberId, newMember);
    return newMember;
  }

  public removeMember(memberId: string): boolean {
    return workspaceDb.members.delete(memberId);
  }

  public suspendMember(memberId: string): WorkspaceMember | null {
    const member = workspaceDb.members.get(memberId);
    if (!member) return null;

    member.status = "SUSPENDED";
    workspaceDb.members.set(memberId, member);
    return member;
  }

  public updateRole(memberId: string, newRole: WorkspaceMember["role"]): WorkspaceMember | null {
    const member = workspaceDb.members.get(memberId);
    if (!member) return null;

    member.role = newRole;
    workspaceDb.members.set(memberId, member);
    return member;
  }

  public transferOwnership(workspaceId: string, newOwnerMemberId: string): boolean {
    const members = this.getWorkspaceMembers(workspaceId);
    const newOwner = members.find(m => m.memberId === newOwnerMemberId);
    if (!newOwner) return false;

    // Demote current owner to ADMIN
    members.forEach(m => {
      if (m.role === "OWNER") {
        m.role = "ADMIN";
        workspaceDb.members.set(m.memberId, m);
      }
    });

    // Promote new owner
    newOwner.role = "OWNER";
    workspaceDb.members.set(newOwner.memberId, newOwner);

    // Update workspace record ownerId
    const ws = workspaceDb.workspaces.get(workspaceId);
    if (ws) {
      ws.ownerId = newOwner.userId;
      ws.updatedAt = new Date().toISOString();
      workspaceDb.workspaces.set(workspaceId, ws);
    }

    return true;
  }
}

export const memberEngine = MemberEngine.getInstance();
