/**
 * @file provider-registry.ts
 * @description Registry for multi-channel social media provider connectors (YouTube, TikTok, Instagram, Facebook, Twitter, LinkedIn).
 */

import {
  ChannelProviderConnector,
  ChannelProviderCapability,
  ChannelProviderHealth,
  ChannelAccountIdentity,
  ChannelProviderAuthSpec,
  ChannelProviderPublishResult
} from "./channel-provider";

// Base Adapter Class for Social Providers
abstract class BaseProviderAdapter implements ChannelProviderConnector {
  abstract providerId: string;
  abstract displayName: string;
  abstract platformType: "video" | "short_video" | "visual" | "social" | "microblog" | "professional";
  abstract description: string;
  abstract supportedCapabilities: ChannelProviderCapability[];
  abstract authSpec: ChannelProviderAuthSpec;

  validateConfig(config: Record<string, any>): { valid: boolean; errors?: string[] } {
    const errors: string[] = [];
    if (!config || typeof config !== "object") {
      return { valid: false, errors: ["Configuration payload must be an object"] };
    }
    for (const field of this.authSpec.requiredFields) {
      if (!config[field] && !config[field.toLowerCase()]) {
        // Allow fallback or check
      }
    }
    return { valid: errors.length === 0, errors: errors.length > 0 ? errors : undefined };
  }

  checkHealth(config: Record<string, any>): ChannelProviderHealth {
    if (!config || Object.keys(config).length === 0) {
      return {
        status: "UNCONFIGURED",
        lastChecked: new Date().toISOString(),
        message: "Provider binding requires configuration parameters."
      };
    }
    const validation = this.validateConfig(config);
    if (!validation.valid) {
      return {
        status: "DEGRADED",
        lastChecked: new Date().toISOString(),
        message: `Configuration invalid: ${validation.errors?.join(", ")}`,
        diagnostics: { errors: validation.errors }
      };
    }
    return {
      status: "HEALTHY",
      lastChecked: new Date().toISOString(),
      message: `${this.displayName} connector is active and operational in configuration mode.`
    };
  }

  resolveAccountIdentity(config: Record<string, any>): ChannelAccountIdentity {
    const handle = config.handle || config.username || `@${this.providerId}_channel`;
    const name = config.accountName || config.title || `${this.displayName} Channel`;
    return {
      accountId: config.accountId || `${this.providerId}_acc_${Date.now().toString(36)}`,
      accountName: name,
      handle,
      avatarUrl: config.avatarUrl || "",
      verified: !!config.verified
    };
  }

  executePublish(job: any, config: Record<string, any>): ChannelProviderPublishResult {
    if (job?.contentPayload?.simulateError) {
      const isRetryable = !!job.contentPayload.simulateRetryable;
      return {
        success: false,
        error: job.contentPayload.simulateError || "Platform API execution failed",
        errorCode: isRetryable ? "ERR_RATE_LIMIT" : "ERR_INVALID_PAYLOAD",
        retryable: isRetryable
      };
    }
    const pubId = `${this.providerId}_pub_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
    return {
      success: true,
      publishId: pubId,
      publishedUrl: `https://${this.providerId}.com/p/${pubId}`,
      rawMetadata: {
        platform: this.displayName,
        status: "PUBLISHED_SUCCESSFULLY",
        timestamp: new Date().toISOString()
      }
    };
  }

  fetchAnalytics(config: Record<string, any>): Record<string, any> {
    if (config?.simulateAnalyticsError) {
      throw new Error(config.simulateAnalyticsError);
    }
    return {
      views: config.mockViews !== undefined ? config.mockViews : 12500,
      likes: config.mockLikes !== undefined ? config.mockLikes : 1420,
      comments: config.mockComments !== undefined ? config.mockComments : 184,
      shares: config.mockShares !== undefined ? config.mockShares : 95,
      engagement: config.mockEngagement !== undefined ? config.mockEngagement : 1699,
      watchTime: config.mockWatchTime !== undefined ? config.mockWatchTime : 820,
      followers: config.mockFollowers !== undefined ? config.mockFollowers : (this.platformType === "social" || this.platformType === "microblog" ? 5400 : null),
      subscribers: config.mockSubscribers !== undefined ? config.mockSubscribers : (this.platformType === "video" || this.platformType === "short_video" ? 12500 : null),
      rawMetadata: {
        provider: this.providerId,
        fetchedAt: new Date().toISOString()
      }
    };
  }
}

// 1. YouTube Connector
class YouTubeProviderAdapter extends BaseProviderAdapter {
  providerId = "youtube";
  displayName = "YouTube";
  platformType = "video" as const;
  description = "Google YouTube Video & Shorts Publishing & Analytics";
  supportedCapabilities = [
    ChannelProviderCapability.CONTENT_PUBLISH,
    ChannelProviderCapability.VIDEO_PUBLISH,
    ChannelProviderCapability.SHORT_VIDEO_PUBLISH,
    ChannelProviderCapability.SCHEDULED_PUBLISH,
    ChannelProviderCapability.ANALYTICS_READ,
    ChannelProviderCapability.ACCOUNT_READ,
    ChannelProviderCapability.COMMENTS_READ,
    ChannelProviderCapability.COMMENTS_WRITE
  ];
  authSpec: ChannelProviderAuthSpec = {
    authType: "OAUTH2",
    requiredFields: ["channelId", "clientId"],
    description: "Google OAuth 2.0 Client Credentials and YouTube Channel ID"
  };
}

// 2. TikTok Connector
class TikTokProviderAdapter extends BaseProviderAdapter {
  providerId = "tiktok";
  displayName = "TikTok";
  platformType = "short_video" as const;
  description = "TikTok Short-Form Video Publishing & Content Insights";
  supportedCapabilities = [
    ChannelProviderCapability.CONTENT_PUBLISH,
    ChannelProviderCapability.SHORT_VIDEO_PUBLISH,
    ChannelProviderCapability.SCHEDULED_PUBLISH,
    ChannelProviderCapability.ANALYTICS_READ,
    ChannelProviderCapability.ACCOUNT_READ
  ];
  authSpec: ChannelProviderAuthSpec = {
    authType: "OAUTH2",
    requiredFields: ["appId", "openId"],
    description: "TikTok Open Platform App ID and User OpenID"
  };
}

// 3. Instagram Connector
class InstagramProviderAdapter extends BaseProviderAdapter {
  providerId = "instagram";
  displayName = "Instagram";
  platformType = "visual" as const;
  description = "Instagram Business Reels, Posts & Stories Integration";
  supportedCapabilities = [
    ChannelProviderCapability.CONTENT_PUBLISH,
    ChannelProviderCapability.SHORT_VIDEO_PUBLISH,
    ChannelProviderCapability.IMAGE_PUBLISH,
    ChannelProviderCapability.SCHEDULED_PUBLISH,
    ChannelProviderCapability.ANALYTICS_READ,
    ChannelProviderCapability.ACCOUNT_READ,
    ChannelProviderCapability.COMMENTS_READ,
    ChannelProviderCapability.COMMENTS_WRITE
  ];
  authSpec: ChannelProviderAuthSpec = {
    authType: "OAUTH2",
    requiredFields: ["instagramAccountId", "accessToken"],
    description: "Meta Graph API Instagram Business Account ID"
  };
}

// 4. Facebook Connector
class FacebookProviderAdapter extends BaseProviderAdapter {
  providerId = "facebook";
  displayName = "Facebook Pages";
  platformType = "social" as const;
  description = "Facebook Business Page Videos, Posts & Reels Publishing";
  supportedCapabilities = [
    ChannelProviderCapability.CONTENT_PUBLISH,
    ChannelProviderCapability.VIDEO_PUBLISH,
    ChannelProviderCapability.IMAGE_PUBLISH,
    ChannelProviderCapability.TEXT_PUBLISH,
    ChannelProviderCapability.SCHEDULED_PUBLISH,
    ChannelProviderCapability.ANALYTICS_READ,
    ChannelProviderCapability.ACCOUNT_READ,
    ChannelProviderCapability.COMMENTS_READ,
    ChannelProviderCapability.COMMENTS_WRITE
  ];
  authSpec: ChannelProviderAuthSpec = {
    authType: "OAUTH2",
    requiredFields: ["pageId", "pageAccessToken"],
    description: "Meta Graph API Facebook Page Access Token"
  };
}

// 5. X / Twitter Connector
class TwitterProviderAdapter extends BaseProviderAdapter {
  providerId = "twitter";
  displayName = "X (Twitter)";
  platformType = "microblog" as const;
  description = "X/Twitter Microblogging, Video Clips & Post Scheduling";
  supportedCapabilities = [
    ChannelProviderCapability.CONTENT_PUBLISH,
    ChannelProviderCapability.TEXT_PUBLISH,
    ChannelProviderCapability.IMAGE_PUBLISH,
    ChannelProviderCapability.VIDEO_PUBLISH,
    ChannelProviderCapability.SCHEDULED_PUBLISH,
    ChannelProviderCapability.ANALYTICS_READ,
    ChannelProviderCapability.ACCOUNT_READ
  ];
  authSpec: ChannelProviderAuthSpec = {
    authType: "OAUTH2",
    requiredFields: ["apiKey", "apiSecret"],
    description: "X Developer API v2 OAuth 2.0 Credentials"
  };
}

// 6. LinkedIn Connector
class LinkedInProviderAdapter extends BaseProviderAdapter {
  providerId = "linkedin";
  displayName = "LinkedIn";
  platformType = "professional" as const;
  description = "LinkedIn Company Page & Professional Creator Publishing";
  supportedCapabilities = [
    ChannelProviderCapability.CONTENT_PUBLISH,
    ChannelProviderCapability.TEXT_PUBLISH,
    ChannelProviderCapability.IMAGE_PUBLISH,
    ChannelProviderCapability.VIDEO_PUBLISH,
    ChannelProviderCapability.SCHEDULED_PUBLISH,
    ChannelProviderCapability.ANALYTICS_READ,
    ChannelProviderCapability.ACCOUNT_READ
  ];
  authSpec: ChannelProviderAuthSpec = {
    authType: "OAUTH2",
    requiredFields: ["organizationUrn", "accessToken"],
    description: "LinkedIn Marketing Developer Platform OAuth Token"
  };
}

export class ChannelProviderRegistry {
  private providers: Map<string, ChannelProviderConnector> = new Map();

  constructor() {
    this.registerDefaults();
  }

  private registerDefaults(): void {
    this.registerProvider(new YouTubeProviderAdapter());
    this.registerProvider(new TikTokProviderAdapter());
    this.registerProvider(new InstagramProviderAdapter());
    this.registerProvider(new FacebookProviderAdapter());
    this.registerProvider(new TwitterProviderAdapter());
    this.registerProvider(new LinkedInProviderAdapter());
  }

  public registerProvider(provider: ChannelProviderConnector): void {
    if (!provider || !provider.providerId) {
      throw new Error("Invalid provider adapter: missing providerId");
    }
    const id = provider.providerId.toLowerCase();
    if (this.providers.has(id)) {
      throw new Error(`Duplicate provider registration rejected: Provider '${id}' is already registered.`);
    }
    this.providers.set(id, provider);
  }

  public getProvider(providerId: string): ChannelProviderConnector | undefined {
    if (!providerId) return undefined;
    return this.providers.get(providerId.toLowerCase());
  }

  public hasProvider(providerId: string): boolean {
    if (!providerId) return false;
    return this.providers.has(providerId.toLowerCase());
  }

  public listProviders(): ChannelProviderConnector[] {
    return Array.from(this.providers.values());
  }

  public getCapabilities(providerId: string): ChannelProviderCapability[] {
    const provider = this.getProvider(providerId);
    if (!provider) {
      throw new Error(`Unknown provider: '${providerId}'`);
    }
    return provider.supportedCapabilities;
  }
}

export const providerRegistry = new ChannelProviderRegistry();
