/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Organization Profile Engine
 */

import { portalDb, CustomerOrganizationProfile } from "./portal-db";

export class OrganizationProfileEngine {
  public static getOrgProfile(orgId: string = 'org-enterprise-01'): CustomerOrganizationProfile {
    let orgProf = portalDb.getOrgProfile(orgId);
    if (!orgProf) {
      orgProf = {
        id: `orgprof-${Date.now()}`,
        organizationId: orgId,
        companyName: 'Enterprise Organization',
        brandName: 'Autonomous AI',
        timezone: 'UTC',
        language: 'en-US',
        region: 'asia-southeast1',
        aiDefaults: {
          modelPreference: 'gemini-2.5-pro',
          creativityTemperature: 0.7,
          autoCategorization: true
        },
        publishingDefaults: {
          autoApprovalRequired: false,
          defaultScheduleTime: '09:00 UTC'
        },
        securityDefaults: {
          mfaEnforced: true,
          allowedIpRanges: ['10.0.0.0/8'],
          sessionTimeoutMinutes: 60
        },
        updatedAt: new Date().toISOString()
      };
      portalDb.saveOrgProfile(orgProf);
    }
    return orgProf;
  }

  public static updateOrgProfile(orgId: string, updates: Partial<CustomerOrganizationProfile>): CustomerOrganizationProfile {
    const orgProf = this.getOrgProfile(orgId);
    if (updates.companyName) orgProf.companyName = updates.companyName;
    if (updates.brandName) orgProf.brandName = updates.brandName;
    if (updates.logoUrl) orgProf.logoUrl = updates.logoUrl;
    if (updates.timezone) orgProf.timezone = updates.timezone;
    if (updates.language) orgProf.language = updates.language;
    if (updates.region) orgProf.region = updates.region;
    if (updates.aiDefaults) orgProf.aiDefaults = { ...orgProf.aiDefaults, ...updates.aiDefaults };
    if (updates.publishingDefaults) orgProf.publishingDefaults = { ...orgProf.publishingDefaults, ...updates.publishingDefaults };
    if (updates.securityDefaults) orgProf.securityDefaults = { ...orgProf.securityDefaults, ...updates.securityDefaults };

    portalDb.saveOrgProfile(orgProf);
    portalDb.addActivity('SYSTEM', 'ORGANIZATION_PROFILE_UPDATED', { orgId, companyName: orgProf.companyName });
    return orgProf;
  }
}
