/**
 * @file organization-engine.ts
 * @description Organization Engine managing top-level multi-workspace enterprise organizations.
 */

import { workspaceDb, OrganizationRecord } from "./workspace-db";

class OrganizationEngine {
  private static instance: OrganizationEngine;

  private constructor() {}

  public static getInstance(): OrganizationEngine {
    if (!OrganizationEngine.instance) {
      OrganizationEngine.instance = new OrganizationEngine();
    }
    return OrganizationEngine.instance;
  }

  public getAllOrganizations(): OrganizationRecord[] {
    return Array.from(workspaceDb.organizations.values());
  }

  public getOrganizationById(organizationId: string): OrganizationRecord | null {
    return workspaceDb.organizations.get(organizationId) || null;
  }

  public createOrganization(name: string, ownerEmail: string, plan: OrganizationRecord["billingProfile"]["plan"] = "PRO_SCALE"): OrganizationRecord {
    const organizationId = `org-${Date.now()}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    
    const newOrg: OrganizationRecord = {
      organizationId,
      name,
      slug,
      billingProfile: {
        plan,
        status: "ACTIVE",
        paymentEmail: ownerEmail
      },
      ownerId: `user-${ownerEmail.replace(/[^a-zA-Z0-9]/g, "_")}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    workspaceDb.organizations.set(organizationId, newOrg);
    return newOrg;
  }
}

export const organizationEngine = OrganizationEngine.getInstance();
