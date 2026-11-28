/**
 * SPRINT C9.1 — Enterprise SaaS Core Foundation
 * Quota Engine
 */

import { saasDb, QuotaMetrics } from "./saas-db";
import { OrganizationPolicyEngine } from "./organization-policy";

export class QuotaEngine {
  public static getQuotaStatus(workspaceId: string) {
    const policy = OrganizationPolicyEngine.getWorkspacePolicy(workspaceId);
    const usage = saasDb.getUsage(workspaceId);
    const current = usage?.lifetime || {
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

    const storageGb = current.storageBytes / (1024 * 1024 * 1024);
    const knowledgeMb = current.knowledgeSizeBytes / (1024 * 1024);
    const workerHours = current.workerSeconds / 3600;

    const limits = policy.quotaPolicy;

    return {
      workspaceId,
      metrics: {
        storage: { currentGb: parseFloat(storageGb.toFixed(2)), maxGb: limits.maxStorageGb, percentage: Math.min(100, (storageGb / limits.maxStorageGb) * 100) },
        renderMinutes: { current: current.renderMinutes, max: limits.maxRenderMinutes, percentage: Math.min(100, (current.renderMinutes / limits.maxRenderMinutes) * 100) },
        aiTokens: { current: current.aiTokens, max: limits.maxAiTokens, percentage: Math.min(100, (current.aiTokens / limits.maxAiTokens) * 100) },
        voiceMinutes: { current: current.voiceMinutes, max: limits.maxVoiceMinutes, percentage: Math.min(100, (current.voiceMinutes / limits.maxVoiceMinutes) * 100) },
        imageGen: { current: current.imageGenCount, max: limits.maxImageGen, percentage: Math.min(100, (current.imageGenCount / limits.maxImageGen) * 100) },
        videoUploads: { current: current.videoUploadCount, max: limits.maxVideoUploads, percentage: Math.min(100, (current.videoUploadCount / limits.maxVideoUploads) * 100) },
        knowledgeSize: { currentMb: parseFloat(knowledgeMb.toFixed(2)), maxMb: limits.maxKnowledgeMb, percentage: Math.min(100, (knowledgeMb / limits.maxKnowledgeMb) * 100) },
        graphSize: { currentNodes: current.graphNodeCount, maxNodes: limits.maxGraphNodes, percentage: Math.min(100, (current.graphNodeCount / limits.maxGraphNodes) * 100) },
        apiCalls: { current: current.apiCallsCount, maxPerDay: limits.maxApiCallsPerDay, percentage: Math.min(100, (current.apiCallsCount / limits.maxApiCallsPerDay) * 100) },
        workerTime: { currentHours: parseFloat(workerHours.toFixed(2)), maxHoursPerMonth: limits.maxWorkerHoursPerMonth, percentage: Math.min(100, (workerHours / limits.maxWorkerHoursPerMonth) * 100) }
      },
      isWithinQuota: true
    };
  }

  public static consumeQuota(workspaceId: string, metric: keyof QuotaMetrics, delta: number): boolean {
    const usage = saasDb.getUsage(workspaceId);
    if (!usage) return false;

    const todayStr = new Date().toISOString().split('T')[0];
    const monthStr = todayStr.substring(0, 7);

    if (!usage.daily[todayStr]) {
      usage.daily[todayStr] = { ...usage.lifetime };
    }
    if (!usage.monthly[monthStr]) {
      usage.monthly[monthStr] = { ...usage.lifetime };
    }

    usage.lifetime[metric] += delta;
    usage.daily[todayStr][metric] += delta;
    usage.monthly[monthStr][metric] += delta;

    saasDb.saveUsage(usage);
    return true;
  }
}
