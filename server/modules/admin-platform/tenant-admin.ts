/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * Tenant Administration Module
 */

import { saasDb, Tenant } from "../saas/saas-db";
import { adminDb } from "./admin-db";

export class TenantAdminEngine {
  public static getAllTenants(): Tenant[] {
    return saasDb.getTenants();
  }

  public static createTenant(params: {
    tenantId: string;
    companyName: string;
    type?: Tenant['type'];
    region?: string;
  }): Tenant {
    const existing = saasDb.getTenant(params.tenantId);
    if (existing) {
      throw new Error(`Tenant ID ${params.tenantId} already exists`);
    }

    const tenant: Tenant = {
      id: params.tenantId,
      organizationId: 'org-enterprise-01',
      name: params.companyName,
      slug: params.tenantId.toLowerCase(),
      type: params.type || 'enterprise',
      status: 'active',
      region: params.region || 'asia-southeast1',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      metadata: { createdByAdmin: true }
    };

    saasDb.saveTenant(tenant);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'TENANT_CREATED', 'tenant', tenant.id, { companyName: tenant.name });
    return tenant;
  }

  public static suspendTenant(tenantId: string): Tenant {
    const tenant = saasDb.getTenant(tenantId);
    if (!tenant) throw new Error(`Tenant ${tenantId} not found`);

    tenant.status = 'suspended';
    saasDb.saveTenant(tenant);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'TENANT_SUSPENDED', 'tenant', tenantId, { previousStatus: 'active' });
    return tenant;
  }

  public static reactivateTenant(tenantId: string): Tenant {
    const tenant = saasDb.getTenant(tenantId);
    if (!tenant) throw new Error(`Tenant ${tenantId} not found`);

    tenant.status = 'active';
    saasDb.saveTenant(tenant);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'TENANT_REACTIVATED', 'tenant', tenantId, { previousStatus: 'suspended' });
    return tenant;
  }

  public static archiveTenant(tenantId: string): Tenant {
    const tenant = saasDb.getTenant(tenantId);
    if (!tenant) throw new Error(`Tenant ${tenantId} not found`);

    tenant.status = 'archived';
    saasDb.saveTenant(tenant);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'TENANT_ARCHIVED', 'tenant', tenantId, {});
    return tenant;
  }

  public static cloneTenant(sourceTenantId: string, targetTenantId: string, newCompanyName: string): Tenant {
    const source = saasDb.getTenant(sourceTenantId);
    if (!source) throw new Error(`Source Tenant ${sourceTenantId} not found`);

    const cloned = this.createTenant({
      tenantId: targetTenantId,
      companyName: newCompanyName,
      type: source.type,
      region: source.region
    });

    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'TENANT_CLONED', 'tenant', targetTenantId, { sourceTenantId });
    return cloned;
  }

  public static transferTenant(tenantId: string, newRegion: string): Tenant {
    const tenant = saasDb.getTenant(tenantId);
    if (!tenant) throw new Error(`Tenant ${tenantId} not found`);

    const oldRegion = tenant.region;
    tenant.region = newRegion;
    saasDb.saveTenant(tenant);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'TENANT_TRANSFERRED_REGION', 'tenant', tenantId, { oldRegion, newRegion });
    return tenant;
  }

  public static mergeTenants(sourceTenantId: string, targetTenantId: string): { success: boolean; message: string } {
    const source = saasDb.getTenant(sourceTenantId);
    const target = saasDb.getTenant(targetTenantId);

    if (!source || !target) throw new Error("Source or Target tenant not found for merge");

    source.status = 'archived';
    saasDb.saveTenant(source);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'TENANTS_MERGED', 'tenant', targetTenantId, { mergedSourceId: sourceTenantId });

    return { success: true, message: `Successfully merged tenant ${sourceTenantId} into ${targetTenantId}` };
  }

  public static splitTenant(tenantId: string, newTenantId: string, newCompanyName: string): Tenant {
    const source = saasDb.getTenant(tenantId);
    if (!source) throw new Error(`Tenant ${tenantId} not found`);

    const split = this.createTenant({
      tenantId: newTenantId,
      companyName: newCompanyName,
      type: source.type,
      region: source.region
    });

    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'TENANT_SPLIT', 'tenant', newTenantId, { originalTenantId: tenantId });
    return split;
  }
}
