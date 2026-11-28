/**
 * SPRINT C9.2 — Enterprise Billing & Subscription Platform
 * Usage Meter - Granular Resource Metering
 */

import { billingDb, UsageMeterData } from "./billing-db";

export class UsageMeterEngine {
  public static getMeter(orgId: string, workspaceId: string): UsageMeterData {
    let meter = billingDb.getUsageMeter(orgId, workspaceId);
    if (!meter) {
      meter = {
        organizationId: orgId,
        workspaceId,
        storageBytes: 0,
        aiTokens: 0,
        voiceMinutes: 0,
        imageGenCount: 0,
        videoRenderMinutes: 0,
        videoUploadCount: 0,
        knowledgeGraphNodes: 0,
        apiCallsCount: 0,
        workerSeconds: 0,
        bandwidthBytes: 0,
        gpuSeconds: 0,
        cpuSeconds: 0,
        memoryByteSeconds: 0,
        lastUpdated: new Date().toISOString()
      };
      billingDb.saveUsageMeter(meter);
    }
    return meter;
  }

  public static recordUsage(params: {
    organizationId: string;
    workspaceId: string;
    metrics: Partial<Omit<UsageMeterData, 'organizationId' | 'workspaceId' | 'lastUpdated'>>;
  }): UsageMeterData {
    const current = this.getMeter(params.organizationId, params.workspaceId);
    const m = params.metrics;

    if (m.storageBytes !== undefined) current.storageBytes += m.storageBytes;
    if (m.aiTokens !== undefined) current.aiTokens += m.aiTokens;
    if (m.voiceMinutes !== undefined) current.voiceMinutes += m.voiceMinutes;
    if (m.imageGenCount !== undefined) current.imageGenCount += m.imageGenCount;
    if (m.videoRenderMinutes !== undefined) current.videoRenderMinutes += m.videoRenderMinutes;
    if (m.videoUploadCount !== undefined) current.videoUploadCount += m.videoUploadCount;
    if (m.knowledgeGraphNodes !== undefined) current.knowledgeGraphNodes += m.knowledgeGraphNodes;
    if (m.apiCallsCount !== undefined) current.apiCallsCount += m.apiCallsCount;
    if (m.workerSeconds !== undefined) current.workerSeconds += m.workerSeconds;
    if (m.bandwidthBytes !== undefined) current.bandwidthBytes += m.bandwidthBytes;
    if (m.gpuSeconds !== undefined) current.gpuSeconds += m.gpuSeconds;
    if (m.cpuSeconds !== undefined) current.cpuSeconds += m.cpuSeconds;
    if (m.memoryByteSeconds !== undefined) current.memoryByteSeconds += m.memoryByteSeconds;

    current.lastUpdated = new Date().toISOString();
    billingDb.saveUsageMeter(current);
    return current;
  }
}
