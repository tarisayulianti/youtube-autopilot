/**
 * @file department-engine.ts
 * @description Department Management Engine supporting creation, renaming, archiving, restoring, members, & health statistics.
 */

import { collaborationDb, DepartmentRecord } from "./organization-db";

class DepartmentEngine {
  private static instance: DepartmentEngine;

  private constructor() {}

  public static getInstance(): DepartmentEngine {
    if (!DepartmentEngine.instance) {
      DepartmentEngine.instance = new DepartmentEngine();
    }
    return DepartmentEngine.instance;
  }

  public getDepartmentsByOrg(organizationId: string = "org-default-001"): DepartmentRecord[] {
    return Array.from(collaborationDb.departments.values()).filter(d => d.organizationId === organizationId);
  }

  public getDepartmentById(departmentId: string): DepartmentRecord | null {
    return collaborationDb.departments.get(departmentId) || null;
  }

  public createDepartment(
    organizationId: string,
    name: string,
    description: string,
    headUserId: string
  ): DepartmentRecord {
    const departmentId = `dept-${Date.now()}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const dept: DepartmentRecord = {
      departmentId,
      organizationId,
      name,
      slug,
      description,
      headUserId,
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    collaborationDb.departments.set(departmentId, dept);
    return dept;
  }

  public renameDepartment(departmentId: string, newName: string, newDescription?: string): DepartmentRecord | null {
    const dept = collaborationDb.departments.get(departmentId);
    if (!dept) return null;

    dept.name = newName;
    dept.slug = newName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    if (newDescription !== undefined) dept.description = newDescription;
    dept.updatedAt = new Date().toISOString();

    collaborationDb.departments.set(departmentId, dept);
    return dept;
  }

  public archiveDepartment(departmentId: string): DepartmentRecord | null {
    const dept = collaborationDb.departments.get(departmentId);
    if (!dept) return null;

    dept.status = "ARCHIVED";
    dept.updatedAt = new Date().toISOString();
    collaborationDb.departments.set(departmentId, dept);
    return dept;
  }

  public restoreDepartment(departmentId: string): DepartmentRecord | null {
    const dept = collaborationDb.departments.get(departmentId);
    if (!dept) return null;

    dept.status = "ACTIVE";
    dept.updatedAt = new Date().toISOString();
    collaborationDb.departments.set(departmentId, dept);
    return dept;
  }

  public getDepartmentMembers(departmentId: string): string[] {
    const teams = Array.from(collaborationDb.teams.values()).filter(t => t.departmentId === departmentId);
    const memberSet = new Set<string>();
    teams.forEach(t => t.members.forEach(m => memberSet.add(m)));
    return Array.from(memberSet);
  }

  public getDepartmentStatistics(departmentId: string) {
    const dept = collaborationDb.departments.get(departmentId);
    const teams = Array.from(collaborationDb.teams.values()).filter(t => t.departmentId === departmentId);
    const projects = Array.from(collaborationDb.projects.values()).filter(p => teams.some(t => t.teamId === p.teamId));
    const members = this.getDepartmentMembers(departmentId);

    return {
      departmentId,
      name: dept?.name || "Unknown Department",
      status: dept?.status || "ARCHIVED",
      totalTeams: teams.length,
      totalProjects: projects.length,
      totalMembers: members.length,
      activeProjectsCount: projects.filter(p => p.status === "ACTIVE").length,
      healthScore: dept?.status === "ACTIVE" ? 98 : 0
    };
  }
}

export const departmentEngine = DepartmentEngine.getInstance();
