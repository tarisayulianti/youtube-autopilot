/**
 * @file channel-db.ts
 * @description Centralized Ledger for Enterprise Multi-Channel Management, profiles, & channel metrics.
 */

import { getDB, saveDB } from "../../db";
import { ChannelProviderBindingRecord } from "./channel-provider";
import { PublishingJobRecord, PublishingAuditRecord } from "./publishing-job";

export interface ChannelRecord {
  channelId: string;
  workspaceId: string;
  youtubeChannelId: string;
  title: string;
  handle: string;
  status: "ACTIVE" | "PAUSED" | "DISCONNECTED" | "SUSPENDED" | "ARCHIVED";
  owner: string;
  timezone: string;
  locale: string;
  niche: string;
  language: string;
  region: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChannelProfileRecord {
  channelId: string;
  brandIdentity: {
    brandName: string;
    tagline: string;
    logoUrl: string;
    bannerUrl: string;
    primaryColor: string;
  };
  contentStyle: {
    pacing: "FAST_PACED" | "BALANCED" | "DEEP_DIVE";
    tone: "AUTHORITATIVE" | "ENTHUSIASTIC" | "DOCUMENTARY" | "CONVERSATIONAL";
    targetAudience: string;
    language: string;
    voiceId: string;
    thumbnailStyle: "MINIMALIST" | "HIGH_CONTRAST_FACE" | "3D_RENDER" | "INFOGRAPHIC";
    promptTemplates: {
      scriptPrompt: string;
      titlePrompt: string;
      descriptionPrompt: string;
    };
  };
  aiProviderSelection: {
    textModel: string;
    imageModel: string;
    voiceProvider: string;
  };
  renderDefaults: {
    resolution: "1080p" | "4k";
    fps: 30 | 60;
    codec: "h264" | "hevc" | "av1";
  };
}

export interface AnalyticsProfileRecord {
  channelId: string;
  ctrTargetPct: number;
  retentionTargetPct: number;
  rpmTargetUsd: number;
  monthlyRevenueTargetUsd: number;
  subscriberTargetCount: number;
  uploadFrequencyPerWeek: number;
  publishingWindowUtc: string;
  audienceProfile: {
    topGeos: string[];
    primaryAgeRange: string;
    genderRatio: string;
  };
  competitorProfile: {
    trackedChannels: string[];
  };
}

export interface PublishingProfileRecord {
  channelId: string;
  uploadCadence: "DAILY" | "BI_WEEKLY" | "WEEKLY" | "CUSTOM";
  defaultVisibility: "PUBLIC" | "UNLISTED" | "PRIVATE";
  shortsRatioPct: number;
  longFormRatioPct: number;
  abTestingEnabled: boolean;
  thumbnailStrategy: string;
  titleStrategy: string;
  hashtagStrategy: string[];
  schedulingRules: {
    daysOfWeek: number[];
    preferredHourUtc: number;
  };
  retryPolicy: {
    maxAttempts: number;
    backoffMinutes: number;
  };
}

export interface ChannelAnalyticsSnapshotRecord {
  snapshotId: string;
  workspaceId: string;
  channelId: string;
  providerId: string;
  timestamp: string;
  metrics: {
    views: number | null;
    likes: number | null;
    comments: number | null;
    shares: number | null;
    engagement: number | null;
    watchTime: number | null;
    followers: number | null;
    subscribers: number | null;
    publishingSuccess: number | null;
    publishingFailure: number | null;
    retryCount: number | null;
  };
  collectionStatus: "SUCCESS" | "PARTIAL" | "FAILED";
  errorMessage?: string;
  rawMetadata?: Record<string, any>;
}

class ChannelDatabase {
  private static instance: ChannelDatabase;

  public channels: Map<string, ChannelRecord> = new Map();
  public profiles: Map<string, ChannelProfileRecord> = new Map();
  public analyticsProfiles: Map<string, AnalyticsProfileRecord> = new Map();
  public publishingProfiles: Map<string, PublishingProfileRecord> = new Map();
  public providerBindings: Map<string, ChannelProviderBindingRecord> = new Map();
  public publishingJobs: Map<string, PublishingJobRecord> = new Map();
  public publishingAuditLogs: Map<string, PublishingAuditRecord[]> = new Map();
  public analyticsSnapshots: Map<string, ChannelAnalyticsSnapshotRecord> = new Map();

  private constructor() {
    this.seedDefaultChannel();
    this.loadFromDisk();
  }

  public saveToDisk(): void {
    try {
      const db = getDB();
      db.multiChannelChannels = Array.from(this.channels.values());
      db.multiChannelProfiles = Array.from(this.profiles.values());
      db.multiChannelAnalyticsProfiles = Array.from(this.analyticsProfiles.values());
      db.multiChannelPublishingProfiles = Array.from(this.publishingProfiles.values());
      db.multiChannelProviderBindings = Array.from(this.providerBindings.values());
      db.multiChannelPublishingJobs = Array.from(this.publishingJobs.values());
      db.multiChannelPublishingAuditLogs = Array.from(this.publishingAuditLogs.entries());
      db.multiChannelAnalyticsSnapshots = Array.from(this.analyticsSnapshots.values());
      saveDB(db);
    } catch (e) {
      console.error("[ChannelDatabase] Failed to save database to disk:", e);
    }
  }

  public loadFromDisk(): void {
    try {
      const db = getDB();
      if (db.multiChannelChannels && Array.isArray(db.multiChannelChannels) && db.multiChannelChannels.length > 0) {
        for (const c of db.multiChannelChannels) {
          if (c?.channelId) this.channels.set(c.channelId, c);
        }
      }
      if (db.multiChannelProfiles && Array.isArray(db.multiChannelProfiles) && db.multiChannelProfiles.length > 0) {
        for (const p of db.multiChannelProfiles) {
          if (p?.channelId) this.profiles.set(p.channelId, p);
        }
      }
      if (db.multiChannelAnalyticsProfiles && Array.isArray(db.multiChannelAnalyticsProfiles) && db.multiChannelAnalyticsProfiles.length > 0) {
        for (const a of db.multiChannelAnalyticsProfiles) {
          if (a?.channelId) this.analyticsProfiles.set(a.channelId, a);
        }
      }
      if (db.multiChannelPublishingProfiles && Array.isArray(db.multiChannelPublishingProfiles) && db.multiChannelPublishingProfiles.length > 0) {
        for (const pub of db.multiChannelPublishingProfiles) {
          if (pub?.channelId) this.publishingProfiles.set(pub.channelId, pub);
        }
      }
      if (db.multiChannelProviderBindings && Array.isArray(db.multiChannelProviderBindings) && db.multiChannelProviderBindings.length > 0) {
        for (const pb of db.multiChannelProviderBindings) {
          if (pb?.bindingId) this.providerBindings.set(pb.bindingId, pb);
        }
      }
      if (db.multiChannelPublishingJobs && Array.isArray(db.multiChannelPublishingJobs) && db.multiChannelPublishingJobs.length > 0) {
        for (const pj of db.multiChannelPublishingJobs) {
          if (pj?.jobId) this.publishingJobs.set(pj.jobId, pj);
        }
      }
      if (db.multiChannelPublishingAuditLogs && Array.isArray(db.multiChannelPublishingAuditLogs) && db.multiChannelPublishingAuditLogs.length > 0) {
        for (const [jobId, audits] of db.multiChannelPublishingAuditLogs) {
          if (jobId && Array.isArray(audits)) this.publishingAuditLogs.set(jobId, audits);
        }
      }
      if (db.multiChannelAnalyticsSnapshots && Array.isArray(db.multiChannelAnalyticsSnapshots) && db.multiChannelAnalyticsSnapshots.length > 0) {
        for (const s of db.multiChannelAnalyticsSnapshots) {
          if (s?.snapshotId) this.analyticsSnapshots.set(s.snapshotId, s);
        }
      }
    } catch (e) {
      console.error("[ChannelDatabase] Failed to load database from disk:", e);
    }
  }

  public static getInstance(): ChannelDatabase {
    if (!ChannelDatabase.instance) {
      ChannelDatabase.instance = new ChannelDatabase();
    }
    return ChannelDatabase.instance;
  }

  private seedDefaultChannel() {
    const defaultChan: ChannelRecord = {
      channelId: "chan-master-001",
      workspaceId: "ws-default-prod",
      youtubeChannelId: "UC_AUTONOMOUS_CEO_PROD",
      title: "Global Tech & AI Automation",
      handle: "@GlobalTechAutomation",
      status: "ACTIVE",
      owner: "user-iyusyusup_a_gmail_com",
      timezone: "Asia/Jakarta",
      locale: "en-US",
      niche: "AI & Tech Innovations",
      language: "en",
      region: "asia-southeast1",
      createdAt: new Date(Date.now() - 31536000000).toISOString(),
      updatedAt: new Date().toISOString()
    };

    const defaultProfile: ChannelProfileRecord = {
      channelId: defaultChan.channelId,
      brandIdentity: {
        brandName: "Global Tech Automation",
        tagline: "Autonomous AI & Strategic Breakthroughs",
        logoUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe",
        bannerUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f",
        primaryColor: "#06B6D4"
      },
      contentStyle: {
        pacing: "FAST_PACED",
        tone: "AUTHORITATIVE",
        targetAudience: "Tech founders, AI engineers, tech enthusiasts & decision makers",
        language: "en",
        voiceId: "21m00Tcm4TlvDq8ikWAM",
        thumbnailStyle: "HIGH_CONTRAST_FACE",
        promptTemplates: {
          scriptPrompt: "Generate a high-retention documentary script on groundbreaking AI tech.",
          titlePrompt: "Generate 5 viral tech headlines with high curiosity gap.",
          descriptionPrompt: "Write an SEO optimized YouTube video description with timestamps and links."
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

    const defaultAnalytics: AnalyticsProfileRecord = {
      channelId: defaultChan.channelId,
      ctrTargetPct: 8.5,
      retentionTargetPct: 58.0,
      rpmTargetUsd: 12.50,
      monthlyRevenueTargetUsd: 15000,
      subscriberTargetCount: 250000,
      uploadFrequencyPerWeek: 5,
      publishingWindowUtc: "14:00-16:00",
      audienceProfile: {
        topGeos: ["US", "DE", "UK", "IN", "ID"],
        primaryAgeRange: "25-34",
        genderRatio: "72% M / 28% F"
      },
      competitorProfile: {
        trackedChannels: ["@Veritasium", "@ColdFusion", "@TechQuickie"]
      }
    };

    const defaultPublishing: PublishingProfileRecord = {
      channelId: defaultChan.channelId,
      uploadCadence: "DAILY",
      defaultVisibility: "PUBLIC",
      shortsRatioPct: 40,
      longFormRatioPct: 60,
      abTestingEnabled: true,
      thumbnailStrategy: "High-contrast bold text with focal neural subject",
      titleStrategy: "High Curiosity + Clear Value Proposition",
      hashtagStrategy: ["#AI", "#Technology", "#ArtificialIntelligence", "#Automation"],
      schedulingRules: {
        daysOfWeek: [1, 2, 3, 4, 5],
        preferredHourUtc: 14
      },
      retryPolicy: {
        maxAttempts: 3,
        backoffMinutes: 5
      }
    };

    this.channels.set(defaultChan.channelId, defaultChan);
    this.profiles.set(defaultChan.channelId, defaultProfile);
    this.analyticsProfiles.set(defaultChan.channelId, defaultAnalytics);
    this.publishingProfiles.set(defaultChan.channelId, defaultPublishing);

    const defaultBinding: ChannelProviderBindingRecord = {
      bindingId: `bind_${defaultChan.channelId}_youtube`,
      workspaceId: defaultChan.workspaceId,
      channelId: defaultChan.channelId,
      providerId: "youtube",
      status: "ACTIVE",
      accountIdentity: {
        accountId: defaultChan.youtubeChannelId,
        accountName: defaultChan.title,
        handle: defaultChan.handle,
        avatarUrl: defaultProfile.brandIdentity.logoUrl,
        verified: true
      },
      config: {
        channelId: defaultChan.youtubeChannelId,
        clientId: "yt_oauth_client_prod_001",
        // K6: JANGAN hardcode API key di sini. Nilai sebelumnya berbentuk kunci Google (AIzaSy...) dan ikut tersimpan bila saveToDisk() berjalan. Kunci YouTube yang asli (bila dibutuhkan) diambil dari env YOUTUBE_API_KEY, bukan dari seed data.
        apiKey: "",
      },
      health: {
        status: "HEALTHY",
        lastChecked: new Date().toISOString(),
        message: "YouTube channel integration operational."
      },
      createdAt: defaultChan.createdAt,
      updatedAt: defaultChan.updatedAt
    };
    this.providerBindings.set(defaultBinding.bindingId, defaultBinding);

    const defaultJob: PublishingJobRecord = {
      jobId: "job-sample-001",
      workspaceId: defaultChan.workspaceId,
      channelId: defaultChan.channelId,
      providerId: "youtube",
      contentType: "VIDEO",
      contentPayload: {
        title: "Autonomous AI Agents in Enterprise Architecture (2026 Breakthroughs)",
        body: "Deep dive into EAOS v2 multi-channel publishing pipelines and autonomous agent operations.",
        mediaUrl: "https://storage.googleapis.com/eaos-prod/videos/sample-001.mp4",
        tags: ["AI", "Automation", "EAOS"]
      },
      scheduledAt: null,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date().toISOString(),
      attemptCount: 1,
      maxAttempts: 3,
      currentStatus: "PUBLISHED",
      errorInfo: null,
      providerResultMetadata: {
        publishId: "youtube_pub_sample001",
        publishedUrl: "https://youtube.com/p/youtube_pub_sample001",
        timestamp: new Date().toISOString()
      }
    };
    this.publishingJobs.set(defaultJob.jobId, defaultJob);

    const defaultSnapshot: ChannelAnalyticsSnapshotRecord = {
      snapshotId: `snap_${defaultChan.channelId}_youtube_init`,
      workspaceId: defaultChan.workspaceId,
      channelId: defaultChan.channelId,
      providerId: "youtube",
      timestamp: new Date().toISOString(),
      metrics: {
        views: 4893000,
        likes: 382400,
        comments: 24500,
        shares: 12400,
        engagement: 419300,
        watchTime: 382400,
        followers: null,
        subscribers: 245300,
        publishingSuccess: 1,
        publishingFailure: 0,
        retryCount: 0
      },
      collectionStatus: "SUCCESS",
      rawMetadata: { seed: true, provider: "youtube" }
    };
    this.analyticsSnapshots.set(defaultSnapshot.snapshotId, defaultSnapshot);
  }
}

export const channelDb = ChannelDatabase.getInstance();
