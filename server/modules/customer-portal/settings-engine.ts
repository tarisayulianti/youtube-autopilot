/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Settings Engine - Security, AI & Publishing Defaults
 */

import { OrganizationProfileEngine } from "./organization-profile";
import { CustomerOrganizationProfile } from "./portal-db";

export class SettingsEngine {
  public static getSettings(orgId: string = 'org-enterprise-01'): CustomerOrganizationProfile {
    return OrganizationProfileEngine.getOrgProfile(orgId);
  }

  public static updateSettings(orgId: string = 'org-enterprise-01', updates: Partial<CustomerOrganizationProfile>): CustomerOrganizationProfile {
    return OrganizationProfileEngine.updateOrgProfile(orgId, updates);
  }
}
