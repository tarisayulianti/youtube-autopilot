/**
 * SPRINT C9.1 — Enterprise SaaS Core Foundation
 * Tenant Context & Isolation Management
 */

import { saasDb, Tenant } from "./saas-db";

export interface TenantContextState {
  tenantId: string;
  tenantName: string;
  type: string;
  status: string;
  region: string;
  dataBoundary: string;
  activeWorkspacesCount: number;
  environment: string;
}

export class TenantContextManager {
  public static getTenantContext(tenantId: string): TenantContextState {
    const tenant = saasDb.getTenant(tenantId) || saasDb.getTenants()[0];
    const workspaces = saasDb.getWorkspaces(tenant.id);

    return {
      tenantId: tenant.id,
      tenantName: tenant.name,
      type: tenant.type,
      status: tenant.status,
      region: tenant.region,
      dataBoundary: `ISOLATED_PARTITION_${tenant.slug.toUpperCase()}`,
      activeWorkspacesCount: workspaces.filter(w => w.status === 'active').length,
      environment: tenant.metadata?.environment || 'production'
    };
  }

  public static assertTenantAccess(tenantId: string, requestedResourceTenantId: string): boolean {
    if (tenantId === 'system' || tenantId === 'super_admin') {
      return true; // Root administrative override
    }
    return tenantId === requestedResourceTenantId;
  }
}
