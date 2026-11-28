/**
 * SPRINT C9.1 — Enterprise SaaS Core Foundation
 * Usage Tracking Engine
 */

import { saasDb, WorkspaceUsage, QuotaMetrics } from "./saas-db";

export class UsageEngine {
  public static getUsageSummary(workspaceId: string) {
    const usage = saasDb.getUsage(workspaceId);
    if (!usage) {
      return {
        workspaceId,
        daily: {},
        weekly: {},
        monthly: {},
        yearly: {},
        lifetime: {
          storageBytes: 0,
          renderMinutes: 0,
          aiTokens: 0,
          voiceMinutes: 0,
          imageGenCount: 0,
          videoUploadCount: 0,
          knowledgeSizeBytes: 0,
          graphNodeCount: 0,
          apiCallsCount: 0,
          workerSeconds: 0
        }
      };
    }

    return usage;
  }

  public static recordUsageBatch(workspaceId: string, deltaMetrics: Partial<QuotaMetrics>): WorkspaceUsage {
    let usage = saasDb.getUsage(workspaceId);
    const todayStr = new Date().toISOString().split('T')[0];
    const monthStr = todayStr.substring(0, 7);
    const yearStr = todayStr.substring(0, 4);

    if (!usage) {
      const zeroMetrics: QuotaMetrics = {
        storageBytes: 0,
        renderMinutes: 0,
        aiTokens: 0,
        voiceMinutes: 0,
        imageGenCount: 0,
        videoUploadCount: 0,
        knowledgeSizeBytes: 0,
        graphNodeCount: 0,
        apiCallsCount: 0,
        workerSeconds: 0
      };
      usage = {
        workspaceId,
        daily: { [todayStr]: { ...zeroMetrics } },
        weekly: { "2026-W31": { ...zeroMetrics } },
        monthly: { [monthStr]: { ...zeroMetrics } },
        yearly: { [yearStr]: { ...zeroMetrics } },
        lifetime: { ...zeroMetrics }
      };
    }

    const keys = Object.keys(deltaMetrics) as (keyof QuotaMetrics)[];
    for (const k of keys) {
      const val = deltaMetrics[k] || 0;
      usage.lifetime[k] = (usage.lifetime[k] || 0) + val;

      if (!usage.daily[todayStr]) usage.daily[todayStr] = { ...usage.lifetime };
      usage.daily[todayStr][k] = (usage.daily[todayStr][k] || 0) + val;

      if (!usage.monthly[monthStr]) usage.monthly[monthStr] = { ...usage.lifetime };
      usage.monthly[monthStr][k] = (usage.monthly[monthStr][k] || 0) + val;

      if (!usage.yearly[yearStr]) usage.yearly[yearStr] = { ...usage.lifetime };
      usage.yearly[yearStr][k] = (usage.yearly[yearStr][k] || 0) + val;
    }

    saasDb.saveUsage(usage);
    return usage;
  }
}
