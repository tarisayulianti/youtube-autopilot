/**
 * @file config-engine.ts
 * @description Workspace Configuration Engine governing localized brand, AI provider, rendering, & retention settings per tenant.
 */

import { workspaceDb, WorkspaceConfig } from "./workspace-db";

class ConfigEngine {
  private static instance: ConfigEngine;

  private constructor() {}

  public static getInstance(): ConfigEngine {
    if (!ConfigEngine.instance) {
      ConfigEngine.instance = new ConfigEngine();
    }
    return ConfigEngine.instance;
  }

  public getWorkspaceConfig(workspaceId: string): WorkspaceConfig | null {
    return workspaceDb.configs.get(workspaceId) || null;
  }

  public updateWorkspaceConfig(workspaceId: string, updates: Partial<WorkspaceConfig>): WorkspaceConfig {
    const existing = workspaceDb.configs.get(workspaceId) || {
      workspaceId,
      timezone: "Asia/Jakarta",
      language: "en",
      currency: "USD",
      brandName: "Autonomous CEO Workspace",
      aiProvider: "Gemini 3.6 Flash",
      renderProvider: "Native FFmpeg HW",
      voiceProvider: "ElevenLabs Neural",
      retentionDays: 180,
      autoPublish: false
    };

    const updated: WorkspaceConfig = {
      ...existing,
      ...updates,
      workspaceId
    };

    workspaceDb.configs.set(workspaceId, updated);

    // Keep workspace timezone in sync
    if (updates.timezone) {
      const ws = workspaceDb.workspaces.get(workspaceId);
      if (ws) {
        ws.timezone = updates.timezone;
        ws.updatedAt = new Date().toISOString();
        workspaceDb.workspaces.set(workspaceId, ws);
      }
    }

    return updated;
  }
}

export const configEngine = ConfigEngine.getInstance();
