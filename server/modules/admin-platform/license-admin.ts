/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * License Administration Module
 */

import { billingDb, License } from "../billing/billing-db";
import { adminDb } from "./admin-db";

export class LicenseAdminEngine {
  public static getAllLicenses(): License[] {
    return billingDb.getLicenses();
  }

  public static generateLicense(params: {
    organizationId: string;
    seats: number;
    tier: string;
  }): License {
    const lic: License = {
      id: `lic-admin-${Date.now()}`,
      licenseKey: `ENT-ADMIN-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      type: 'enterprise',
      organizationId: params.organizationId,
      tenantId: 'tenant-prod-alpha',
      planTier: 'ENTERPRISE',
      maxSeats: params.seats || 100,
      issuedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 365 * 86400000).toISOString(),
      status: 'active',
      features: ['custom_ai', 'multi_region', 'dedicated_support', 'audit_vault']
    };

    billingDb.saveLicense(lic);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'LICENSE_GENERATED', 'license', lic.id, { key: lic.licenseKey, seats: lic.maxSeats });
    return lic;
  }

  public static revokeLicense(licenseId: string): License {
    const list = billingDb.getLicenses();
    const lic = list.find(l => l.id === licenseId || l.licenseKey === licenseId);
    if (!lic) throw new Error(`License ${licenseId} not found`);

    lic.status = 'revoked';
    billingDb.saveLicense(lic);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'LICENSE_REVOKED', 'license', licenseId, {});
    return lic;
  }

  public static upgradeLicense(licenseId: string, additionalSeats: number): License {
    const list = billingDb.getLicenses();
    const lic = list.find(l => l.id === licenseId || l.licenseKey === licenseId);
    if (!lic) throw new Error(`License ${licenseId} not found`);

    lic.maxSeats += additionalSeats;
    billingDb.saveLicense(lic);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'LICENSE_UPGRADED', 'license', licenseId, { addedSeats: additionalSeats, totalSeats: lic.maxSeats });
    return lic;
  }
}
