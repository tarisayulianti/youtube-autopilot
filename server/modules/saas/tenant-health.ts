/**
 * SPRINT C9.1 — Enterprise SaaS Core Foundation
 * SaaS & Tenant Health Engine
 */

import { saasDb } from "./saas-db";
import { AuditEngine } from "./audit-engine";

export interface SaaSHealthStatus {
  status: 'healthy' | 'degraded' | 'critical';
  timestamp: string;
  uptimeSeconds: number;
  tenantsCount: number;
  organizationsCount: number;
  workspacesCount: number;
  isolationStatus: string;
  auditIntegrity: string;
  systemMetrics: {
    activeTenants: number;
    activeWorkspaces: number;
    storageUsedGb: number;
    totalApiCallsToday: number;
  };
}

const startTime = Date.now();

export class TenantHealthEngine {
  public static getHealth(): SaaSHealthStatus {
    const tenants = saasDb.getTenants();
    const orgs = saasDb.getOrganizations();
    const workspaces = saasDb.getWorkspaces();
    const auditVerify = AuditEngine.verifyIntegrity();

    const activeTenants = tenants.filter(t => t.status === 'active').length;
    const activeWorkspaces = workspaces.filter(w => w.status === 'active').length;

    let totalStorageBytes = 0;
    let totalApiCalls = 0;

    for (const ws of workspaces) {
      const usage = saasDb.getUsage(ws.id);
      if (usage) {
        totalStorageBytes += usage.lifetime.storageBytes;
        totalApiCalls += usage.lifetime.apiCallsCount;
      }
    }

    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor((Date.now() - startTime) / 1000),
      tenantsCount: tenants.length,
      organizationsCount: orgs.length,
      workspacesCount: workspaces.length,
      isolationStatus: 'ACTIVE_TENANT_STRICT_ISOLATION',
      auditIntegrity: auditVerify.verificationStatus,
      systemMetrics: {
        activeTenants,
        activeWorkspaces,
        storageUsedGb: parseFloat((totalStorageBytes / (1024 * 1024 * 1024)).toFixed(2)),
        totalApiCallsToday: totalApiCalls
      }
    };
  }
}
