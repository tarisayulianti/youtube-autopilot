/**
 * @file channel-engine.ts
 * @description Channel Lifecycle Engine implementing CRUD, connect, disconnect, clone, export/import, & channel stats.
 */

import { channelDb, ChannelRecord, ChannelProfileRecord, AnalyticsProfileRecord, PublishingProfileRecord } from "./channel-db";

class ChannelEngine {
  private static instance: ChannelEngine;

  private constructor() {}

  public static getInstance(): ChannelEngine {
    if (!ChannelEngine.instance) {
      ChannelEngine.instance = new ChannelEngine();
    }
    return ChannelEngine.instance;
  }

  public getChannelsByWorkspace(workspaceId: string): ChannelRecord[] {
    return Array.from(channelDb.channels.values()).filter(c => c.workspaceId === workspaceId);
  }

  public getChannelById(channelId: string): ChannelRecord | null {
    return channelDb.channels.get(channelId) || null;
  }

  public connectChannel(
    workspaceId: string,
    youtubeChannelId: string,
    title: string,
    handle: string,
    owner: string,
    niche: string = "Technology",
    timezone: string = "Asia/Jakarta"
  ): ChannelRecord {
    const channelId = `chan-${Date.now()}`;
    const newChan: ChannelRecord = {
      channelId,
      workspaceId,
      youtubeChannelId,
      title,
      handle,
      status: "ACTIVE",
      owner,
      timezone,
      locale: "en-US",
      niche,
      language: "en",
      region: "asia-southeast1",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const newProfile: ChannelProfileRecord = {
      channelId,
      brandIdentity: {
        brandName: title,
        tagline: `Official Channel for ${title}`,
        logoUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe",
        bannerUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f",
        primaryColor: "#8B5CF6"
      },
      contentStyle: {
        pacing: "BALANCED",
        tone: "ENTHUSIASTIC",
        targetAudience: "Global Niche Enthusiasts",
        language: "en",
        voiceId: "21m00Tcm4TlvDq8ikWAM",
        thumbnailStyle: "MINIMALIST",
        promptTemplates: {
          scriptPrompt: "Generate an engaging YouTube video script.",
          titlePrompt: "Generate 5 viral headlines.",
          descriptionPrompt: "Write an SEO YouTube description."
        }
      },
      aiProviderSelection: {
        textModel: "Gemini 3.6 Flash",
        imageModel: "Imagen 3.1 Neural",
        voiceProvider: "ElevenLabs Neural TTS"
      },
      renderDefaults: {
        resolution: "1080p",
        fps: 60,
        codec: "h264"
      }
    };

    const newAnalytics: AnalyticsProfileRecord = {
      channelId,
      ctrTargetPct: 7.5,
      retentionTargetPct: 50.0,
      rpmTargetUsd: 10.0,
      monthlyRevenueTargetUsd: 5000,
      subscriberTargetCount: 50000,
      uploadFrequencyPerWeek: 3,
      publishingWindowUtc: "12:00-14:00",
      audienceProfile: {
        topGeos: ["US", "IN", "ID"],
        primaryAgeRange: "18-34",
        genderRatio: "65% M / 35% F"
      },
      competitorProfile: {
        trackedChannels: []
      }
    };

    const newPublishing: PublishingProfileRecord = {
      channelId,
      uploadCadence: "BI_WEEKLY",
      defaultVisibility: "PUBLIC",
      shortsRatioPct: 50,
      longFormRatioPct: 50,
      abTestingEnabled: false,
      thumbnailStrategy: "Minimalist bold visual with subject highlight",
      titleStrategy: "Clarity and curiosity gap",
      hashtagStrategy: ["#Content", "#YouTube", "#Automated"],
      schedulingRules: {
        daysOfWeek: [1, 3, 5],
        preferredHourUtc: 14
      },
      retryPolicy: {
        maxAttempts: 3,
        backoffMinutes: 5
      }
    };

    channelDb.channels.set(channelId, newChan);
    channelDb.profiles.set(channelId, newProfile);
    channelDb.analyticsProfiles.set(channelId, newAnalytics);
    channelDb.publishingProfiles.set(channelId, newPublishing);
    channelDb.saveToDisk();

    return newChan;
  }

  public updateChannel(channelId: string, updates: Partial<ChannelRecord>): ChannelRecord | null {
    const channel = channelDb.channels.get(channelId);
    if (!channel) return null;

    const updated: ChannelRecord = {
      ...channel,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    channelDb.channels.set(channelId, updated);
    channelDb.saveToDisk();
    return updated;
  }

  public disconnectChannel(channelId: string): ChannelRecord | null {
    const channel = channelDb.channels.get(channelId);
    if (!channel) return null;

    channel.status = "DISCONNECTED";
    channel.updatedAt = new Date().toISOString();
    channelDb.channels.set(channelId, channel);
    channelDb.saveToDisk();
    return channel;
  }

  public archiveChannel(channelId: string): ChannelRecord | null {
    const channel = channelDb.channels.get(channelId);
    if (!channel) return null;

    channel.status = "ARCHIVED";
    channel.updatedAt = new Date().toISOString();
    channelDb.channels.set(channelId, channel);
    channelDb.saveToDisk();
    return channel;
  }

  public restoreChannel(channelId: string): ChannelRecord | null {
    const channel = channelDb.channels.get(channelId);
    if (!channel) return null;

    channel.status = "ACTIVE";
    channel.updatedAt = new Date().toISOString();
    channelDb.channels.set(channelId, channel);
    channelDb.saveToDisk();
    return channel;
  }

  public cloneChannelSettings(sourceChannelId: string, targetTitle: string, targetHandle: string): ChannelRecord | null {
    const sourceChan = channelDb.channels.get(sourceChannelId);
    if (!sourceChan) return null;

    const cloned = this.connectChannel(
      sourceChan.workspaceId,
      `UC_${Date.now()}`,
      targetTitle,
      targetHandle,
      sourceChan.owner,
      sourceChan.niche,
      sourceChan.timezone
    );

    const sourceProfile = channelDb.profiles.get(sourceChannelId);
    if (sourceProfile) {
      channelDb.profiles.set(cloned.channelId, {
        ...sourceProfile,
        channelId: cloned.channelId,
        brandIdentity: {
          ...sourceProfile.brandIdentity,
          brandName: targetTitle
        }
      });
    }

    const sourceAnalytics = channelDb.analyticsProfiles.get(sourceChannelId);
    if (sourceAnalytics) {
      channelDb.analyticsProfiles.set(cloned.channelId, {
        ...sourceAnalytics,
        channelId: cloned.channelId
      });
    }

    const sourcePublishing = channelDb.publishingProfiles.get(sourceChannelId);
    if (sourcePublishing) {
      channelDb.publishingProfiles.set(cloned.channelId, {
        ...sourcePublishing,
        channelId: cloned.channelId
      });
    }

    channelDb.saveToDisk();
    return cloned;
  }

  public duplicatePublishingStrategy(sourceChannelId: string, targetChannelId: string): boolean {
    const sourcePub = channelDb.publishingProfiles.get(sourceChannelId);
    if (!sourcePub) return false;

    channelDb.publishingProfiles.set(targetChannelId, {
      ...sourcePub,
      channelId: targetChannelId
    });
    channelDb.saveToDisk();
    return true;
  }

  public exportConfiguration(channelId: string): string {
    const channel = channelDb.channels.get(channelId);
    const profile = channelDb.profiles.get(channelId);
    const analytics = channelDb.analyticsProfiles.get(channelId);
    const publishing = channelDb.publishingProfiles.get(channelId);

    return JSON.stringify({
      version: "C7.2-CHANNEL-SPEC-V1",
      exportedAt: new Date().toISOString(),
      channel,
      profile,
      analytics,
      publishing
    }, null, 2);
  }

  public importConfiguration(workspaceId: string, jsonPayload: string): ChannelRecord | null {
    try {
      const data = JSON.parse(jsonPayload);
      if (!data.channel) return null;

      const newChan = this.connectChannel(
        workspaceId,
        data.channel.youtubeChannelId || `UC_${Date.now()}`,
        `${data.channel.title} (Imported)`,
        data.channel.handle || "@ImportedChannel",
        data.channel.owner || "imported-owner",
        data.channel.niche || "General",
        data.channel.timezone || "Asia/Jakarta"
      );

      if (data.profile) {
        channelDb.profiles.set(newChan.channelId, { ...data.profile, channelId: newChan.channelId });
      }
      if (data.analytics) {
        channelDb.analyticsProfiles.set(newChan.channelId, { ...data.analytics, channelId: newChan.channelId });
      }
      if (data.publishing) {
        channelDb.publishingProfiles.set(newChan.channelId, { ...data.publishing, channelId: newChan.channelId });
      }

      channelDb.saveToDisk();
      return newChan;
    } catch (e) {
      return null;
    }
  }

  public getChannelStatistics(channelId: string) {
    const channel = channelDb.channels.get(channelId);
    const analytics = channelDb.analyticsProfiles.get(channelId);
    const publishing = channelDb.publishingProfiles.get(channelId);

    return {
      channelId,
      title: channel?.title || "Unknown Channel",
      status: channel?.status || "DISCONNECTED",
      niche: channel?.niche || "N/A",
      targetUploadFrequencyPerWeek: analytics?.uploadFrequencyPerWeek || 0,
      targetMonthlyRevenue: analytics?.monthlyRevenueTargetUsd || 0,
      uploadCadence: publishing?.uploadCadence || "WEEKLY",
      shortsRatio: publishing?.shortsRatioPct || 50
    };
  }
}

export const channelEngine = ChannelEngine.getInstance();
