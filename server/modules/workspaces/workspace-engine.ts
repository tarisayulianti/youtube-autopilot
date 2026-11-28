/**
 * @file workspace-engine.ts
 * @description Workspace Lifecycle Engine implementing CRUD, archive/restore, cloning, export/import & health stats.
 */

import { workspaceDb, WorkspaceRecord, WorkspaceConfig, WorkspaceQuota } from "./workspace-db";

class WorkspaceEngine {
  private static instance: WorkspaceEngine;

  private constructor() {}

  public static getInstance(): WorkspaceEngine {
    if (!WorkspaceEngine.instance) {
      WorkspaceEngine.instance = new WorkspaceEngine();
    }
    return WorkspaceEngine.instance;
  }

  public getAllWorkspaces(organizationId?: string): WorkspaceRecord[] {
    const list = Array.from(workspaceDb.workspaces.values());
    if (organizationId) {
      return list.filter(w => w.organizationId === organizationId);
    }
    return list;
  }

  public getWorkspaceById(workspaceId: string): WorkspaceRecord | null {
    return workspaceDb.workspaces.get(workspaceId) || null;
  }

  public createWorkspace(
    organizationId: string,
    name: string,
    ownerId: string,
    description: string = "",
    region: string = "asia-southeast1",
    timezone: string = "Asia/Jakarta"
  ): WorkspaceRecord {
    const workspaceId = `ws-${Date.now()}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

    const newWs: WorkspaceRecord = {
      workspaceId,
      organizationId,
      slug,
      name,
      description,
      timezone,
      locale: "en-US",
      region,
      status: "ACTIVE",
      ownerId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1
    };

    const defaultConfig: WorkspaceConfig = {
      workspaceId,
      timezone,
      language: "en",
      currency: "USD",
      brandName: name,
      aiProvider: "Gemini 3.6 Flash",
      renderProvider: "Native FFmpeg HW",
      voiceProvider: "ElevenLabs Neural",
      retentionDays: 180,
      autoPublish: false
    };

    const defaultQuota: WorkspaceQuota = {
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

    workspaceDb.workspaces.set(workspaceId, newWs);
    workspaceDb.configs.set(workspaceId, defaultConfig);
    workspaceDb.quotas.set(workspaceId, defaultQuota);

    return newWs;
  }

  public updateWorkspace(workspaceId: string, updates: Partial<WorkspaceRecord>): WorkspaceRecord | null {
    const ws = workspaceDb.workspaces.get(workspaceId);
    if (!ws) return null;

    const updated: WorkspaceRecord = {
      ...ws,
      ...updates,
      updatedAt: new Date().toISOString(),
      version: ws.version + 1
    };

    workspaceDb.workspaces.set(workspaceId, updated);
    return updated;
  }

  public archiveWorkspace(workspaceId: string): WorkspaceRecord | null {
    const ws = workspaceDb.workspaces.get(workspaceId);
    if (!ws) return null;

    ws.status = "ARCHIVED";
    ws.archivedAt = new Date().toISOString();
    ws.updatedAt = new Date().toISOString();
    ws.version += 1;

    workspaceDb.workspaces.set(workspaceId, ws);
    return ws;
  }

  public restoreWorkspace(workspaceId: string): WorkspaceRecord | null {
    const ws = workspaceDb.workspaces.get(workspaceId);
    if (!ws) return null;

    ws.status = "ACTIVE";
    delete ws.archivedAt;
    ws.updatedAt = new Date().toISOString();
    ws.version += 1;

    workspaceDb.workspaces.set(workspaceId, ws);
    return ws;
  }

  public cloneWorkspace(sourceWorkspaceId: string, newName: string, newOwnerId: string): WorkspaceRecord | null {
    const sourceWs = workspaceDb.workspaces.get(sourceWorkspaceId);
    if (!sourceWs) return null;

    const clonedWs = this.createWorkspace(
      sourceWs.organizationId,
      newName,
      newOwnerId,
      `Cloned from ${sourceWs.name}`,
      sourceWs.region,
      sourceWs.timezone
    );

    const sourceConfig = workspaceDb.configs.get(sourceWorkspaceId);
    if (sourceConfig) {
      workspaceDb.configs.set(clonedWs.workspaceId, {
        ...sourceConfig,
        workspaceId: clonedWs.workspaceId,
        brandName: newName
      });
    }

    return clonedWs;
  }

  public exportWorkspace(workspaceId: string): string {
    const ws = workspaceDb.workspaces.get(workspaceId);
    const config = workspaceDb.configs.get(workspaceId);
    const quota = workspaceDb.quotas.get(workspaceId);
    const members = Array.from(workspaceDb.members.values()).filter(m => m.workspaceId === workspaceId);
    const channels = Array.from(workspaceDb.channels.values()).filter(c => c.workspaceId === workspaceId);

    return JSON.stringify({
      version: "C7.1-EXPORT-V1",
      exportedAt: new Date().toISOString(),
      workspace: ws,
      config,
      quota,
      members,
      channels
    }, null, 2);
  }

  public importWorkspace(organizationId: string, jsonPayload: string): WorkspaceRecord | null {
    try {
      const data = JSON.parse(jsonPayload);
      if (!data.workspace) return null;

      const ws = this.createWorkspace(
        organizationId,
        `${data.workspace.name} (Imported)`,
        data.workspace.ownerId || "imported-owner",
        data.workspace.description || "",
        data.workspace.region || "asia-southeast1",
        data.workspace.timezone || "Asia/Jakarta"
      );

      return ws;
    } catch (e) {
      return null;
    }
  }

  public getWorkspaceStatistics(workspaceId: string) {
    const members = Array.from(workspaceDb.members.values()).filter(m => m.workspaceId === workspaceId);
    const channels = Array.from(workspaceDb.channels.values()).filter(c => c.workspaceId === workspaceId);
    const quota = workspaceDb.quotas.get(workspaceId);

    return {
      workspaceId,
      memberCount: members.length,
      channelCount: channels.length,
      primaryChannel: channels.find(c => c.isPrimary)?.title || "None",
      storageUsageMb: quota?.storageMbUsed || 0,
      monthlyRenders: quota?.monthlyRendersUsed || 0,
      aiTokensUsed: quota?.monthlyAiTokensUsed || 0
    };
  }
}

export const workspaceEngine = WorkspaceEngine.getInstance();
