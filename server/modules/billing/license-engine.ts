/**
 * SPRINT C9.2 — Enterprise Billing & Subscription Platform
 * License Engine - Key Generation, Validation & Entitlements
 */

import { billingDb, License, LicenseType, PlanTier } from "./billing-db";

export class LicenseEngine {
  public static getAllLicenses(orgId?: string): License[] {
    return billingDb.getLicenses(orgId);
  }

  public static issueLicense(params: {
    type: LicenseType;
    organizationId: string;
    tenantId: string;
    workspaceId?: string;
    planTier: PlanTier;
    durationDays?: number;
    maxSeats?: number;
    features?: string[];
  }): License {
    const key = this.generateLicenseKey(params.type, params.planTier);
    const now = new Date();
    const days = params.durationDays || 365;
    const expiresAt = new Date(now.getTime() + days * 86400000).toISOString();

    const license: License = {
      id: `lic-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      licenseKey: key,
      type: params.type,
      organizationId: params.organizationId,
      tenantId: params.tenantId,
      workspaceId: params.workspaceId,
      planTier: params.planTier,
      issuedAt: now.toISOString(),
      expiresAt,
      maxSeats: params.maxSeats || 50,
      features: params.features || ['company_brain', 'agent_orchestrator', 'execution_engine'],
      status: 'active'
    };

    billingDb.saveLicense(license);
    billingDb.addLedger(license.id, 'LICENSE_ISSUED', { key: license.licenseKey, type: license.type });
    return license;
  }

  public static validateLicense(licenseKey: string): { valid: boolean; reason?: string; license?: License } {
    const licenses = billingDb.getLicenses();
    const found = licenses.find(l => l.licenseKey === licenseKey);

    if (!found) {
      return { valid: false, reason: 'Invalid license key' };
    }

    if (found.status === 'revoked') {
      return { valid: false, reason: 'License has been revoked', license: found };
    }

    const now = new Date();
    if (new Date(found.expiresAt) < now) {
      found.status = 'expired';
      billingDb.saveLicense(found);
      return { valid: false, reason: 'License has expired', license: found };
    }

    return { valid: true, license: found };
  }

  public static revokeLicense(licenseId: string, reason?: string): License {
    const licenses = billingDb.getLicenses();
    const found = licenses.find(l => l.id === licenseId);
    if (!found) throw new Error(`License ${licenseId} not found`);

    found.status = 'revoked';
    billingDb.saveLicense(found);
    billingDb.addLedger(licenseId, 'LICENSE_REVOKED', { reason: reason || 'Administrative revocation' });
    return found;
  }

  private static generateLicenseKey(type: LicenseType, tier: PlanTier): string {
    const typeCode = type.substring(0, 3).toUpperCase();
    const tierCode = tier.substring(0, 3).toUpperCase();
    const rand1 = Math.random().toString(36).substring(2, 6).toUpperCase();
    const rand2 = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${typeCode}-${tierCode}-${new Date().getFullYear()}-${rand1}-${rand2}`;
  }
}
