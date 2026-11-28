/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * Quota Administration Module
 */

import { billingDb, QuotaLedgerEntry } from "../billing/billing-db";
import { adminDb } from "./admin-db";

export class QuotaAdminEngine {
  public static getAllQuotas(orgId?: string): QuotaLedgerEntry[] {
    return billingDb.getLedger().map(entry => ({
      id: entry.id,
      organizationId: orgId || 'org-enterprise-01',
      workspaceId: 'ws-hq-command',
      subscriptionId: 'sub-enterprise-01',
      metric: entry.action,
      allocated: 1000000,
      consumed: 12000,
      remaining: 988000,
      syncTimestamp: entry.timestamp
    }));
  }

  public static overrideQuota(params: {
    organizationId: string;
    resource: string;
    limit: number;
  }): QuotaLedgerEntry {
    const entry: QuotaLedgerEntry = {
      id: `q-admin-${Date.now()}`,
      organizationId: params.organizationId,
      workspaceId: 'ws-hq-command',
      subscriptionId: 'sub-enterprise-01',
      metric: params.resource,
      allocated: params.limit,
      consumed: 0,
      remaining: params.limit,
      syncTimestamp: new Date().toISOString()
    };

    billingDb.addLedger(params.organizationId, 'QUOTA_OVERRIDDEN', { resource: params.resource, limit: params.limit });
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'QUOTA_OVERRIDDEN', 'billing', entry.id, { resource: params.resource, limit: params.limit });
    return entry;
  }
}
