/**
 * SPRINT C9.2 — Enterprise Billing & Subscription Platform
 * Quota Synchronization Engine - Subscription → Quota → Workspace → Engines
 */

import { billingDb, QuotaLedgerEntry } from "./billing-db";
import { SubscriptionEngine } from "./subscription-engine";
import { PlanEngine } from "./plan-engine";
import { UsageMeterEngine } from "./usage-meter";

export class QuotaSyncEngine {
  public static syncWorkspaceQuota(orgId: string, workspaceId: string): QuotaLedgerEntry[] {
    const subs = SubscriptionEngine.getAllSubscriptions(orgId);
    const activeSub = subs.find(s => s.status === 'active' || s.status === 'trialing') || subs[0];

    if (!activeSub) {
      throw new Error(`No active subscription found for organization ${orgId}`);
    }

    const plan = PlanEngine.getPlanById(activeSub.planId);
    if (!plan) {
      throw new Error(`Plan ${activeSub.planId} not found`);
    }

    const usage = UsageMeterEngine.getMeter(orgId, workspaceId);
    const now = new Date().toISOString();

    const ledger: QuotaLedgerEntry[] = [
      {
        id: `qsync-${Date.now()}-ai`,
        organizationId: orgId,
        workspaceId,
        subscriptionId: activeSub.id,
        metric: 'ai_tokens',
        allocated: plan.limits.maxAiTokens,
        consumed: usage.aiTokens,
        remaining: Math.max(0, plan.limits.maxAiTokens - usage.aiTokens),
        syncTimestamp: now
      },
      {
        id: `qsync-${Date.now()}-storage`,
        organizationId: orgId,
        workspaceId,
        subscriptionId: activeSub.id,
        metric: 'storage_gb',
        allocated: plan.limits.maxStorageGb,
        consumed: Math.round(usage.storageBytes / (1024 * 1024 * 1024)),
        remaining: Math.max(0, plan.limits.maxStorageGb - Math.round(usage.storageBytes / (1024 * 1024 * 1024))),
        syncTimestamp: now
      },
      {
        id: `qsync-${Date.now()}-worker`,
        organizationId: orgId,
        workspaceId,
        subscriptionId: activeSub.id,
        metric: 'worker_hours',
        allocated: plan.limits.maxWorkerHours,
        consumed: Math.round(usage.workerSeconds / 3600),
        remaining: Math.max(0, plan.limits.maxWorkerHours - Math.round(usage.workerSeconds / 3600)),
        syncTimestamp: now
      }
    ];

    billingDb.addLedger(workspaceId, 'QUOTA_SYNCHRONIZED', { orgId, metricsCount: ledger.length });
    return ledger;
  }
}
