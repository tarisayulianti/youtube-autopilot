/**
 * @file publishing-profile.ts
 * @description Publishing Profile Engine managing cadence, visibility, A/B testing, & YouTube scheduling rules per channel.
 */

import { channelDb, PublishingProfileRecord } from "./channel-db";

class PublishingProfileEngine {
  private static instance: PublishingProfileEngine;

  private constructor() {}

  public static getInstance(): PublishingProfileEngine {
    if (!PublishingProfileEngine.instance) {
      PublishingProfileEngine.instance = new PublishingProfileEngine();
    }
    return PublishingProfileEngine.instance;
  }

  public getPublishingProfile(channelId: string): PublishingProfileRecord | null {
    return channelDb.publishingProfiles.get(channelId) || null;
  }

  public updatePublishingProfile(channelId: string, updates: Partial<PublishingProfileRecord>): PublishingProfileRecord | null {
    const existing = channelDb.publishingProfiles.get(channelId);
    if (!existing) return null;

    const updated: PublishingProfileRecord = {
      ...existing,
      ...updates,
      schedulingRules: { ...existing.schedulingRules, ...updates.schedulingRules },
      retryPolicy: { ...existing.retryPolicy, ...updates.retryPolicy }
    };

    channelDb.publishingProfiles.set(channelId, updated);
    channelDb.saveToDisk();
    return updated;
  }
}

export const publishingProfileEngine = PublishingProfileEngine.getInstance();
