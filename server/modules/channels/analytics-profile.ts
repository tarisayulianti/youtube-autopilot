/**
 * @file analytics-profile.ts
 * @description Analytics Profile Engine managing CTR targets, RPM goals, audience demographics, & competitive tracking.
 */

import { channelDb, AnalyticsProfileRecord } from "./channel-db";

class AnalyticsProfileEngine {
  private static instance: AnalyticsProfileEngine;

  private constructor() {}

  public static getInstance(): AnalyticsProfileEngine {
    if (!AnalyticsProfileEngine.instance) {
      AnalyticsProfileEngine.instance = new AnalyticsProfileEngine();
    }
    return AnalyticsProfileEngine.instance;
  }

  public getAnalyticsProfile(channelId: string): AnalyticsProfileRecord | null {
    return channelDb.analyticsProfiles.get(channelId) || null;
  }

  public updateAnalyticsProfile(channelId: string, updates: Partial<AnalyticsProfileRecord>): AnalyticsProfileRecord | null {
    const existing = channelDb.analyticsProfiles.get(channelId);
    if (!existing) return null;

    const updated: AnalyticsProfileRecord = {
      ...existing,
      ...updates,
      audienceProfile: { ...existing.audienceProfile, ...updates.audienceProfile },
      competitorProfile: { ...existing.competitorProfile, ...updates.competitorProfile }
    };

    channelDb.analyticsProfiles.set(channelId, updated);
    channelDb.saveToDisk();
    return updated;
  }
}

export const analyticsProfileEngine = AnalyticsProfileEngine.getInstance();
