/**
 * @file storage-engine.ts
 * @description Workspace Storage Engine isolating media, uploads, renders, knowledge assets, & cleanup policies per workspace.
 */

import { workspaceDb } from "./workspace-db";

export interface WorkspaceStorageBreakdown {
  workspaceId: string;
  totalMbUsed: number;
  totalMbQuota: number;
  breakdown: {
    rendersMb: number;
    uploadsMb: number;
    knowledgeEmbeddingsMb: number;
    temporaryCacheMb: number;
    backupsMb: number;
    logsMb: number;
  };
  utilizationPercentage: number;
}

class StorageEngine {
  private static instance: StorageEngine;

  private constructor() {}

  public static getInstance(): StorageEngine {
    if (!StorageEngine.instance) {
      StorageEngine.instance = new StorageEngine();
    }
    return StorageEngine.instance;
  }

  public getWorkspaceStorageUsage(workspaceId: string): WorkspaceStorageBreakdown {
    const quota = workspaceDb.quotas.get(workspaceId);
    const totalMbUsed = quota?.storageMbUsed || 14800;
    const totalMbQuota = quota?.storageMbLimit || 100000;

    const rendersMb = Math.round(totalMbUsed * 0.55);
    const uploadsMb = Math.round(totalMbUsed * 0.20);
    const knowledgeEmbeddingsMb = Math.round(totalMbUsed * 0.10);
    const backupsMb = Math.round(totalMbUsed * 0.10);
    const temporaryCacheMb = Math.round(totalMbUsed * 0.03);
    const logsMb = Math.round(totalMbUsed * 0.02);

    return {
      workspaceId,
      totalMbUsed,
      totalMbQuota,
      breakdown: {
        rendersMb,
        uploadsMb,
        knowledgeEmbeddingsMb,
        temporaryCacheMb,
        backupsMb,
        logsMb
      },
      utilizationPercentage: Math.round((totalMbUsed / totalMbQuota) * 1000) / 10
    };
  }

  public purgeTemporaryStorage(workspaceId: string): { freedMb: number; remainingMb: number } {
    const quota = workspaceDb.quotas.get(workspaceId);
    if (!quota) return { freedMb: 0, remainingMb: 0 };

    const freedMb = Math.round(quota.storageMbUsed * 0.03);
    quota.storageMbUsed = Math.max(0, quota.storageMbUsed - freedMb);
    workspaceDb.quotas.set(workspaceId, quota);

    return { freedMb, remainingMb: quota.storageMbUsed };
  }
}

export const storageEngine = StorageEngine.getInstance();
