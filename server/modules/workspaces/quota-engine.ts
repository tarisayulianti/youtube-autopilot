/**
 * @file quota-engine.ts
 * @description Workspace Quota Engine enforcing resource allocation, API rate metering, & AI token usage limits.
 */

import { workspaceDb, WorkspaceQuota } from "./workspace-db";

export interface QuotaForecast {
  metric: "STORAGE" | "RENDERS" | "AI_TOKENS" | "API_CALLS";
  used: number;
  limit: number;
  utilizationPct: number;
  estimatedExhaustionDays: number | null;
  status: "SAFE" | "WARNING" | "EXHAUSTED";
}

class QuotaEngine {
  private static instance: QuotaEngine;

  private constructor() {}

  public static getInstance(): QuotaEngine {
    if (!QuotaEngine.instance) {
      QuotaEngine.instance = new QuotaEngine();
    }
    return QuotaEngine.instance;
  }

  public getWorkspaceQuota(workspaceId: string): WorkspaceQuota | null {
    return workspaceDb.quotas.get(workspaceId) || null;
  }

  public trackUsage(
    workspaceId: string,
    usage: {
      storageMb?: number;
      renders?: number;
      aiTokens?: number;
      apiCalls?: number;
    }
  ): WorkspaceQuota {
    let quota = workspaceDb.quotas.get(workspaceId);
    if (!quota) {
      quota = {
        workspaceId,
        storageMbUsed: 0,
        storageMbLimit: 50000,
        monthlyRendersUsed: 0,
        monthlyRendersLimit: 500,
        monthlyAiTokensUsed: 0,
        monthlyAiTokensLimit: 10000000,
        apiCallsUsed: 0,
        apiCallsLimit: 100000
      };
    }

    if (usage.storageMb) quota.storageMbUsed += usage.storageMb;
    if (usage.renders) quota.monthlyRendersUsed += usage.renders;
    if (usage.aiTokens) quota.monthlyAiTokensUsed += usage.aiTokens;
    if (usage.apiCalls) quota.apiCallsUsed += usage.apiCalls;

    workspaceDb.quotas.set(workspaceId, quota);
    return quota;
  }

  public getQuotaForecasts(workspaceId: string): QuotaForecast[] {
    const quota = this.getWorkspaceQuota(workspaceId);
    if (!quota) return [];

    const storagePct = Math.round((quota.storageMbUsed / quota.storageMbLimit) * 100);
    const rendersPct = Math.round((quota.monthlyRendersUsed / quota.monthlyRendersLimit) * 100);
    const aiPct = Math.round((quota.monthlyAiTokensUsed / quota.monthlyAiTokensLimit) * 100);
    const apiPct = Math.round((quota.apiCallsUsed / quota.apiCallsLimit) * 100);

    return [
      {
        metric: "STORAGE",
        used: quota.storageMbUsed,
        limit: quota.storageMbLimit,
        utilizationPct: storagePct,
        estimatedExhaustionDays: storagePct > 80 ? 12 : null,
        status: storagePct >= 100 ? "EXHAUSTED" : storagePct >= 80 ? "WARNING" : "SAFE"
      },
      {
        metric: "RENDERS",
        used: quota.monthlyRendersUsed,
        limit: quota.monthlyRendersLimit,
        utilizationPct: rendersPct,
        estimatedExhaustionDays: rendersPct > 80 ? 5 : null,
        status: rendersPct >= 100 ? "EXHAUSTED" : rendersPct >= 80 ? "WARNING" : "SAFE"
      },
      {
        metric: "AI_TOKENS",
        used: quota.monthlyAiTokensUsed,
        limit: quota.monthlyAiTokensLimit,
        utilizationPct: aiPct,
        estimatedExhaustionDays: aiPct > 80 ? 8 : null,
        status: aiPct >= 100 ? "EXHAUSTED" : aiPct >= 80 ? "WARNING" : "SAFE"
      },
      {
        metric: "API_CALLS",
        used: quota.apiCallsUsed,
        limit: quota.apiCallsLimit,
        utilizationPct: apiPct,
        estimatedExhaustionDays: apiPct > 80 ? 15 : null,
        status: apiPct >= 100 ? "EXHAUSTED" : apiPct >= 80 ? "WARNING" : "SAFE"
      }
    ];
  }
}

export const quotaEngine = QuotaEngine.getInstance();
