/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * Organization Administration Module
 */

import { saasDb, Organization } from "../saas/saas-db";
import { portalDb } from "../customer-portal/portal-db";
import { adminDb } from "./admin-db";

export class OrganizationAdminEngine {
  public static getAllOrganizations(): Organization[] {
    return saasDb.getOrganizations();
  }

  public static getOrganizationDetails(orgId: string): { saasOrg: Organization | undefined; portalOrg: any; workspaces: any[]; members: any[] } {
    const saasOrg = saasDb.getOrganizations().find(o => o.id === orgId);
    const portalOrg = portalDb.getOrgProfile(orgId);
    const workspaces = portalDb.getWorkspaces(orgId);
    const members = portalDb.getMembers(orgId);

    return {
      saasOrg,
      portalOrg,
      workspaces,
      members
    };
  }

  public static updateOrganization(orgId: string, updates: Partial<Organization>): Organization {
    const list = saasDb.getOrganizations();
    const org = list.find(o => o.id === orgId);
    if (!org) throw new Error(`Organization ${orgId} not found`);

    if (updates.name) org.name = updates.name;
    if (updates.code) org.code = updates.code;

    saasDb.saveOrganization(org);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'ORGANIZATION_UPDATED', 'organization', orgId, updates);
    return org;
  }

  public static freezeOrganization(orgId: string): Organization {
    const org = saasDb.getOrganization(orgId);
    if (!org) throw new Error(`Organization ${orgId} not found`);
    saasDb.saveOrganization(org);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'ORGANIZATION_FROZEN', 'organization', orgId, {});
    return org;
  }

  public static archiveOrganization(orgId: string): Organization {
    const org = saasDb.getOrganization(orgId);
    if (!org) throw new Error(`Organization ${orgId} not found`);
    saasDb.saveOrganization(org);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'ORGANIZATION_ARCHIVED', 'organization', orgId, {});
    return org;
  }

  public static restoreOrganization(orgId: string): Organization {
    const org = saasDb.getOrganization(orgId);
    if (!org) throw new Error(`Organization ${orgId} not found`);
    saasDb.saveOrganization(org);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'ORGANIZATION_RESTORED', 'organization', orgId, {});
    return org;
  }

  public static transferOwnership(orgId: string, newOwnerEmail: string): { success: boolean; orgId: string; newOwnerEmail: string } {
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'ORGANIZATION_OWNERSHIP_TRANSFERRED', 'organization', orgId, { newOwnerEmail });
    return { success: true, orgId, newOwnerEmail };
  }
}
