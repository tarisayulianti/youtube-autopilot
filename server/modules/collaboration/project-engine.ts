/**
 * @file project-engine.ts
 * @description Project Management Engine linking Workspaces, Channels, Objectives, Budget, Priority, & Progress Health.
 */

import { collaborationDb, ProjectRecord } from "./organization-db";

class ProjectEngine {
  private static instance: ProjectEngine;

  private constructor() {}

  public static getInstance(): ProjectEngine {
    if (!ProjectEngine.instance) {
      ProjectEngine.instance = new ProjectEngine();
    }
    return ProjectEngine.instance;
  }

  public getProjectsByOrg(organizationId: string = "org-default-001"): ProjectRecord[] {
    return Array.from(collaborationDb.projects.values()).filter(p => p.organizationId === organizationId);
  }

  public getProjectsByTeam(teamId: string): ProjectRecord[] {
    return Array.from(collaborationDb.projects.values()).filter(p => p.teamId === teamId);
  }

  public getProjectById(projectId: string): ProjectRecord | null {
    return collaborationDb.projects.get(projectId) || null;
  }

  public createProject(
    teamId: string,
    organizationId: string,
    name: string,
    description: string,
    workspaceIds: string[] = ["ws-default-prod"],
    channelIds: string[] = ["chan-master-001"],
    objectives: string[] = [],
    priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "HIGH",
    budgetUsd: number = 10000,
    deadline: string = new Date(Date.now() + 30 * 86400000).toISOString()
  ): ProjectRecord {
    const projectId = `proj-${Date.now()}`;
    const project: ProjectRecord = {
      projectId,
      teamId,
      organizationId,
      name,
      description,
      workspaceIds,
      channelIds,
      objectives,
      status: "ACTIVE",
      priority,
      budgetUsd,
      deadline,
      progressPct: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    collaborationDb.projects.set(projectId, project);
    return project;
  }

  public updateProject(projectId: string, updates: Partial<ProjectRecord>): ProjectRecord | null {
    const existing = collaborationDb.projects.get(projectId);
    if (!existing) return null;

    const updated: ProjectRecord = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    collaborationDb.projects.set(projectId, updated);
    return updated;
  }

  public archiveProject(projectId: string): ProjectRecord | null {
    const proj = collaborationDb.projects.get(projectId);
    if (!proj) return null;

    proj.status = "ARCHIVED";
    proj.updatedAt = new Date().toISOString();
    collaborationDb.projects.set(projectId, proj);
    return proj;
  }

  public getProjectHealth(projectId: string) {
    const proj = collaborationDb.projects.get(projectId);
    if (!proj) return { score: 0, status: "CRITICAL" };

    const isOverdue = new Date(proj.deadline).getTime() < Date.now();
    const score = proj.status === "COMPLETED" ? 100 : proj.status === "ACTIVE" ? (isOverdue ? 65 : 95) : 50;

    return {
      projectId,
      name: proj.name,
      status: proj.status,
      priority: proj.priority,
      progressPct: proj.progressPct,
      budgetUsd: proj.budgetUsd,
      workspacesCount: proj.workspaceIds.length,
      channelsCount: proj.channelIds.length,
      score,
      healthStatus: score >= 90 ? "HEALTHY" : score >= 70 ? "DEGRADED" : "CRITICAL"
    };
  }
}

export const projectEngine = ProjectEngine.getInstance();
