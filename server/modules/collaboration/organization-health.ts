/**
 * @file organization-health.ts
 * @description Organization Health Monitoring Engine scoring department isolation, team velocity, approval throughput, & overall health.
 */

import { collaborationDb } from "./organization-db";
import { departmentEngine } from "./department-engine";
import { teamEngine } from "./team-engine";
import { projectEngine } from "./project-engine";

export interface OrganizationHealthReport {
  organizationId: string;
  organizationName: string;
  timestamp: string;
  overallHealthScore: number;
  status: "HEALTHY" | "DEGRADED" | "CRITICAL";
  metrics: {
    departmentsCount: number;
    activeDepartmentsCount: number;
    teamsCount: number;
    activeTeamsCount: number;
    projectsCount: number;
    activeProjectsCount: number;
    totalMembersCount: number;
    workspacesBoundCount: number;
    channelsBoundCount: number;
    pendingApprovalsCount: number;
    totalActivitiesCount: number;
  };
  departmentHealth: { id: string; name: string; score: number; status: string }[];
}

class OrganizationHealthChecker {
  private static instance: OrganizationHealthChecker;

  private constructor() {}

  public static getInstance(): OrganizationHealthChecker {
    if (!OrganizationHealthChecker.instance) {
      OrganizationHealthChecker.instance = new OrganizationHealthChecker();
    }
    return OrganizationHealthChecker.instance;
  }

  public getOrganizationHealth(organizationId: string = "org-default-001"): OrganizationHealthReport {
    const org = collaborationDb.organizations.get(organizationId);
    const depts = departmentEngine.getDepartmentsByOrg(organizationId);
    const teams = teamEngine.getTeamsByOrg(organizationId);
    const projects = projectEngine.getProjectsByOrg(organizationId);
    const approvals = Array.from(collaborationDb.approvals.values()).filter(a => a.organizationId === organizationId);
    const activities = collaborationDb.activities.filter(a => a.organizationId === organizationId);

    const pendingApprovals = approvals.filter(a => a.status === "REVIEW").length;

    const deptHealthList = depts.map(d => {
      const stats = departmentEngine.getDepartmentStatistics(d.departmentId);
      return {
        id: d.departmentId,
        name: d.name,
        score: stats.healthScore,
        status: stats.healthScore >= 90 ? "HEALTHY" : "DEGRADED"
      };
    });

    const uniqueMembers = new Set<string>();
    teams.forEach(t => t.members.forEach(m => uniqueMembers.add(m)));

    const uniqueWorkspaces = new Set<string>();
    const uniqueChannels = new Set<string>();
    projects.forEach(p => {
      p.workspaceIds.forEach(w => uniqueWorkspaces.add(w));
      p.channelIds.forEach(c => uniqueChannels.add(c));
    });

    const baseScore = deptHealthList.length > 0
      ? Math.round(deptHealthList.reduce((acc, curr) => acc + curr.score, 0) / deptHealthList.length)
      : 100;

    const overallHealthScore = pendingApprovals > 10 ? Math.max(60, baseScore - 15) : baseScore;

    return {
      organizationId: org?.organizationId || organizationId,
      organizationName: org?.name || "Enterprise Organization",
      timestamp: new Date().toISOString(),
      overallHealthScore,
      status: overallHealthScore >= 90 ? "HEALTHY" : overallHealthScore >= 70 ? "DEGRADED" : "CRITICAL",
      metrics: {
        departmentsCount: depts.length,
        activeDepartmentsCount: depts.filter(d => d.status === "ACTIVE").length,
        teamsCount: teams.length,
        activeTeamsCount: teams.filter(t => t.status === "ACTIVE").length,
        projectsCount: projects.length,
        activeProjectsCount: projects.filter(p => p.status === "ACTIVE").length,
        totalMembersCount: uniqueMembers.size,
        workspacesBoundCount: uniqueWorkspaces.size,
        channelsBoundCount: uniqueChannels.size,
        pendingApprovalsCount: pendingApprovals,
        totalActivitiesCount: activities.length
      },
      departmentHealth: deptHealthList
    };
  }
}

export const organizationHealthChecker = OrganizationHealthChecker.getInstance();
