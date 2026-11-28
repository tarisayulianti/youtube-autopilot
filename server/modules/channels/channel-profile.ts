/**
 * @file channel-profile.ts
 * @description Channel Profile Engine managing Brand Identity, Content Style, AI Provider Selection, & Memory Isolation.
 */

import { channelDb, ChannelProfileRecord } from "./channel-db";

class ChannelProfileEngine {
  private static instance: ChannelProfileEngine;

  private constructor() {}

  public static getInstance(): ChannelProfileEngine {
    if (!ChannelProfileEngine.instance) {
      ChannelProfileEngine.instance = new ChannelProfileEngine();
    }
    return ChannelProfileEngine.instance;
  }

  public getProfile(channelId: string): ChannelProfileRecord | null {
    return channelDb.profiles.get(channelId) || null;
  }

  public updateProfile(channelId: string, updates: Partial<ChannelProfileRecord>): ChannelProfileRecord | null {
    const existing = channelDb.profiles.get(channelId);
    if (!existing) return null;

    const updated: ChannelProfileRecord = {
      ...existing,
      ...updates,
      brandIdentity: { ...existing.brandIdentity, ...(updates.brandIdentity || {}) },
      contentStyle: { ...existing.contentStyle, ...(updates.contentStyle || {}) },
      aiProviderSelection: { ...existing.aiProviderSelection, ...(updates.aiProviderSelection || {}) },
      renderDefaults: { ...existing.renderDefaults, ...(updates.renderDefaults || {}) }
    };

    channelDb.profiles.set(channelId, updated);
    channelDb.saveToDisk();
    return updated;
  }

  public updateBrandIdentity(channelId: string, brandIdentity: Partial<ChannelProfileRecord['brandIdentity']>): ChannelProfileRecord | null {
    const existing = channelDb.profiles.get(channelId);
    if (!existing) return null;

    if (brandIdentity.brandName !== undefined && typeof brandIdentity.brandName !== "string") {
      throw new Error("Invalid brandName");
    }

    const updated: ChannelProfileRecord = {
      ...existing,
      brandIdentity: {
        ...existing.brandIdentity,
        ...brandIdentity
      }
    };

    channelDb.profiles.set(channelId, updated);
    channelDb.saveToDisk();
    return updated;
  }

  public updateAiBinding(channelId: string, aiBinding: Partial<ChannelProfileRecord['aiProviderSelection']>): ChannelProfileRecord | null {
    const existing = channelDb.profiles.get(channelId);
    if (!existing) return null;

    // Validate inputs
    if (aiBinding.textModel !== undefined && typeof aiBinding.textModel !== "string") {
      throw new Error("Invalid textModel parameter");
    }
    if (aiBinding.imageModel !== undefined && typeof aiBinding.imageModel !== "string") {
      throw new Error("Invalid imageModel parameter");
    }
    if (aiBinding.voiceProvider !== undefined && typeof aiBinding.voiceProvider !== "string") {
      throw new Error("Invalid voiceProvider parameter");
    }

    const updated: ChannelProfileRecord = {
      ...existing,
      aiProviderSelection: {
        ...existing.aiProviderSelection,
        ...aiBinding
      }
    };

    channelDb.profiles.set(channelId, updated);
    channelDb.saveToDisk();
    return updated;
  }
}

export const channelProfileEngine = ChannelProfileEngine.getInstance();
