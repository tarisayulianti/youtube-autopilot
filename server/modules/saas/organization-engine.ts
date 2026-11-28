/**
 * SPRINT C9.1 — Enterprise SaaS Core Foundation
 * Organization Engine
 */

import { saasDb, Organization, Department, Team, OrganizationPolicy } from "./saas-db";

export class OrganizationEngine {
  public static getAllOrganizations(): Organization[] {
    return saasDb.getOrganizations();
  }

  public static getOrganizationById(id: string): Organization | undefined {
    return saasDb.getOrganization(id);
  }

  public static createOrganization(params: {
    name: string;
    code: string;
    policy?: Partial<OrganizationPolicy>;
  }): Organization {
    const id = `org-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newOrg: Organization = {
      id,
      name: params.name,
      code: params.code.toUpperCase(),
      departments: [
        { id: `dept-exec-${id}`, name: "Executive & Strategy", code: "EXEC" },
        { id: `dept-eng-${id}`, name: "Engineering & Operations", code: "ENG" }
      ],
      teams: [
        { id: `team-core-${id}`, name: "Core Intelligence Team", departmentId: `dept-exec-${id}` }
      ],
      policy: {
        dataRetentionDays: params.policy?.dataRetentionDays ?? 365,
        enforceMfa: params.policy?.enforceMfa ?? true,
        allowedRegions: params.policy?.allowedRegions ?? ["us-central1", "asia-southeast1", "europe-west1"],
        maxTenants: params.policy?.maxTenants ?? 100,
        maxWorkspacesPerTenant: params.policy?.maxWorkspacesPerTenant ?? 500
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    saasDb.saveOrganization(newOrg);
    saasDb.addAuditLog({
      tenantId: 'system',
      organizationId: newOrg.id,
      workspaceId: 'system',
      userId: 'system-org-engine',
      action: 'ORGANIZATION_CREATED',
      resource: `Organization:${newOrg.id}`,
      details: { name: newOrg.name, code: newOrg.code },
      ip: '127.0.0.1'
    });

    return newOrg;
  }

  public static addDepartment(orgId: string, department: { name: string; code: string }): Organization {
    const org = saasDb.getOrganization(orgId);
    if (!org) {
      throw new Error(`Organization ${orgId} not found`);
    }

    const newDept: Department = {
      id: `dept-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      name: department.name,
      code: department.code.toUpperCase()
    };

    org.departments.push(newDept);
    saasDb.saveOrganization(org);

    return org;
  }

  public static addTeam(orgId: string, team: { name: string; departmentId: string }): Organization {
    const org = saasDb.getOrganization(orgId);
    if (!org) {
      throw new Error(`Organization ${orgId} not found`);
    }

    const newTeam: Team = {
      id: `team-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      name: team.name,
      departmentId: team.departmentId
    };

    org.teams.push(newTeam);
    saasDb.saveOrganization(org);

    return org;
  }

  public static getOrganizationTree(orgId: string) {
    const org = saasDb.getOrganization(orgId);
    if (!org) return null;

    const tenants = saasDb.getTenants().filter(t => t.organizationId === orgId);
    const workspaces = saasDb.getWorkspaces().filter(w => w.organizationId === orgId);

    return {
      organization: org,
      tenants: tenants.map(t => ({
        tenant: t,
        workspaces: workspaces.filter(w => w.tenantId === t.id)
      }))
    };
  }
}
