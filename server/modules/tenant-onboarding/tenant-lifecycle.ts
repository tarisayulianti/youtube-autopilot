/**
 * SPRINT C9.7 — Enterprise Tenant Onboarding Platform
 * Tenant Lifecycle State Machine
 */

import { onboardingDb, TenantRecord } from './onboarding-db';

export class TenantLifecycle {
  public suspendTenant(tenantId: string, reason: string): TenantRecord {
    const tenant = onboardingDb.getTenant(tenantId);
    if (!tenant) throw new Error(`Tenant ${tenantId} not found`);

    tenant.status = 'suspended';
    tenant.updatedAt = new Date().toISOString();
    onboardingDb.saveTenant(tenant);
    onboardingDb.logAudit(tenantId, 'TENANT_SUSPENDED', `Suspended. Reason: ${reason}`);
    return tenant;
  }

  public resumeTenant(tenantId: string): TenantRecord {
    const tenant = onboardingDb.getTenant(tenantId);
    if (!tenant) throw new Error(`Tenant ${tenantId} not found`);

    tenant.status = 'active';
    tenant.updatedAt = new Date().toISOString();
    onboardingDb.saveTenant(tenant);
    onboardingDb.logAudit(tenantId, 'TENANT_RESUMED', 'Tenant resumed to active operational status.');
    return tenant;
  }

  public cloneTenant(sourceTenantId: string, newName: string): TenantRecord {
    const source = onboardingDb.getTenant(sourceTenantId);
    if (!source) throw new Error(`Source tenant ${sourceTenantId} not found`);

    const newId = `tenant-${Date.now().toString(36)}`;
    const cloned: TenantRecord = {
      ...source,
      id: newId,
      name: newName,
      domain: `${newName.toLowerCase().replace(/[^a-z0-9]/g, '')}.autonomousceo.ai`,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onboardingDb.saveTenant(cloned);
    onboardingDb.logAudit(newId, 'TENANT_CLONED', `Cloned from source tenant ${sourceTenantId}`);
    return cloned;
  }

  public recoverTenant(tenantId: string): TenantRecord {
    const tenant = onboardingDb.getTenant(tenantId);
    if (!tenant) throw new Error(`Tenant ${tenantId} not found`);

    tenant.status = 'active';
    tenant.updatedAt = new Date().toISOString();
    onboardingDb.saveTenant(tenant);
    onboardingDb.logAudit(tenantId, 'TENANT_RECOVERED', 'Tenant state and isolation recovered.');
    return tenant;
  }
}

export const tenantLifecycle = new TenantLifecycle();
