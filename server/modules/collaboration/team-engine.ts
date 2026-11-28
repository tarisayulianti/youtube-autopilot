/**
 * @file team-engine.ts
 * @description Team Management Engine supporting teams creation, member assignment, team roles, activity logs, & team statistics.
 */

import { collaborationDb, TeamRecord } from "./organization-db";

export interface TeamMemberRole {
  userId: string;
  role: "LEAD" | "SENIOR_OPERATOR" | "ANALYST" | "REVIEWER" | "MEMBER";
  assignedAt: string;
}

class TeamEngine {
  private static instance: TeamEngine;
  private teamRoles: Map<string, TeamMemberRole[]> = new Map();

  private constructor() {
    // Seed default role
    this.teamRoles.set("team-tech-content", [
      { userId: "user-iyusyusup_a_gmail_com", role: "LEAD", assignedAt: new Date().toISOString() },
      { userId: "user-operator-1", role: "SENIOR_OPERATOR", assignedAt: new Date().toISOString() },
      { userId: "user-analyst-1", role: "ANALYST", assignedAt: new Date().toISOString() }
    ]);
  }

  public static getInstance(): TeamEngine {
    if (!TeamEngine.instance) {
      TeamEngine.instance = new TeamEngine();
    }
    return TeamEngine.instance;
  }

  public getTeamsByOrg(organizationId: string = "org-default-001"): TeamRecord[] {
    return Array.from(collaborationDb.teams.values()).filter(t => t.organizationId === organizationId);
  }

  public getTeamsByDepartment(departmentId: string): TeamRecord[] {
    return Array.from(collaborationDb.teams.values()).filter(t => t.departmentId === departmentId);
  }

  public getTeamById(teamId: string): TeamRecord | null {
    return collaborationDb.teams.get(teamId) || null;
  }

  public createTeam(
    departmentId: string,
    organizationId: string,
    name: string,
    leadUserId: string,
    members: string[] = []
  ): TeamRecord {
    const teamId = `team-${Date.now()}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const allMembers = Array.from(new Set([leadUserId, ...members]));

    const team: TeamRecord = {
      teamId,
      departmentId,
      organizationId,
      name,
      slug,
      leadUserId,
      members: allMembers,
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    collaborationDb.teams.set(teamId, team);

    const roles: TeamMemberRole[] = allMembers.map(m => ({
      userId: m,
      role: m === leadUserId ? "LEAD" : "MEMBER",
      assignedAt: new Date().toISOString()
    }));
    this.teamRoles.set(teamId, roles);

    return team;
  }

  public deleteTeam(teamId: string): boolean {
    this.teamRoles.delete(teamId);
    return collaborationDb.teams.delete(teamId);
  }

  public archiveTeam(teamId: string): TeamRecord | null {
    const team = collaborationDb.teams.get(teamId);
    if (!team) return null;

    team.status = "ARCHIVED";
    team.updatedAt = new Date().toISOString();
    collaborationDb.teams.set(teamId, team);
    return team;
  }

  public restoreTeam(teamId: string): TeamRecord | null {
    const team = collaborationDb.teams.get(teamId);
    if (!team) return null;

    team.status = "ACTIVE";
    team.updatedAt = new Date().toISOString();
    collaborationDb.teams.set(teamId, team);
    return team;
  }

  public assignMember(teamId: string, userId: string, role: "LEAD" | "SENIOR_OPERATOR" | "ANALYST" | "REVIEWER" | "MEMBER" = "MEMBER"): TeamRecord | null {
    const team = collaborationDb.teams.get(teamId);
    if (!team) return null;

    if (!team.members.includes(userId)) {
      team.members.push(userId);
      team.updatedAt = new Date().toISOString();
      collaborationDb.teams.set(teamId, team);
    }

    const currentRoles = this.teamRoles.get(teamId) || [];
    const idx = currentRoles.findIndex(r => r.userId === userId);
    if (idx >= 0) {
      currentRoles[idx].role = role;
    } else {
      currentRoles.push({ userId, role, assignedAt: new Date().toISOString() });
    }
    this.teamRoles.set(teamId, currentRoles);

    return team;
  }

  public removeMember(teamId: string, userId: string): TeamRecord | null {
    const team = collaborationDb.teams.get(teamId);
    if (!team) return null;

    team.members = team.members.filter(m => m !== userId);
    team.updatedAt = new Date().toISOString();
    collaborationDb.teams.set(teamId, team);

    const currentRoles = this.teamRoles.get(teamId) || [];
    this.teamRoles.set(teamId, currentRoles.filter(r => r.userId !== userId));

    return team;
  }

  public getTeamRoles(teamId: string): TeamMemberRole[] {
    return this.teamRoles.get(teamId) || [];
  }

  public getTeamStatistics(teamId: string) {
    const team = collaborationDb.teams.get(teamId);
    const projects = Array.from(collaborationDb.projects.values()).filter(p => p.teamId === teamId);
    const activities = collaborationDb.activities.filter(a => a.teamId === teamId);

    return {
      teamId,
      name: team?.name || "Unknown Team",
      status: team?.status || "ARCHIVED",
      memberCount: team?.members.length || 0,
      activeProjects: projects.filter(p => p.status === "ACTIVE").length,
      totalActivitiesCount: activities.length,
      healthScore: team?.status === "ACTIVE" ? 96 : 0
    };
  }
}

export const teamEngine = TeamEngine.getInstance();
