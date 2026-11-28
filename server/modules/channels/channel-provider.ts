/**
 * @file channel-provider.ts
 * @description Standardized Provider Connector abstraction, types, capability model, and security redaction helpers.
 */

export enum ChannelProviderCapability {
  CONTENT_PUBLISH = "CONTENT_PUBLISH",
  VIDEO_PUBLISH = "VIDEO_PUBLISH",
  SHORT_VIDEO_PUBLISH = "SHORT_VIDEO_PUBLISH",
  IMAGE_PUBLISH = "IMAGE_PUBLISH",
  TEXT_PUBLISH = "TEXT_PUBLISH",
  SCHEDULED_PUBLISH = "SCHEDULED_PUBLISH",
  ANALYTICS_READ = "ANALYTICS_READ",
  ACCOUNT_READ = "ACCOUNT_READ",
  COMMENTS_READ = "COMMENTS_READ",
  COMMENTS_WRITE = "COMMENTS_WRITE"
}

export type ChannelProviderHealthStatus =
  | "HEALTHY"
  | "DEGRADED"
  | "UNAVAILABLE"
  | "UNCONFIGURED"
  | "UNKNOWN";

export interface ChannelProviderHealth {
  status: ChannelProviderHealthStatus;
  lastChecked: string;
  message?: string;
  diagnostics?: Record<string, any>;
}

export interface ChannelProviderAuthSpec {
  authType: "OAUTH2" | "API_KEY" | "CUSTOM";
  requiredFields: string[];
  description: string;
}

export interface ChannelAccountIdentity {
  accountId?: string;
  accountName?: string;
  handle?: string;
  avatarUrl?: string;
  verified: boolean;
}

export interface ChannelProviderPublishResult {
  success: boolean;
  publishId?: string;
  publishedUrl?: string;
  error?: string;
  errorCode?: string;
  retryable?: boolean;
  rawMetadata?: Record<string, any>;
}

export interface ChannelProviderConnector {
  providerId: string;
  displayName: string;
  platformType: "video" | "short_video" | "visual" | "social" | "microblog" | "professional";
  description: string;
  supportedCapabilities: ChannelProviderCapability[];
  authSpec: ChannelProviderAuthSpec;
  validateConfig(config: Record<string, any>): { valid: boolean; errors?: string[] };
  checkHealth(config: Record<string, any>): Promise<ChannelProviderHealth> | ChannelProviderHealth;
  resolveAccountIdentity(config: Record<string, any>): Promise<ChannelAccountIdentity> | ChannelAccountIdentity;
  executePublish?(job: any, config: Record<string, any>): Promise<ChannelProviderPublishResult> | ChannelProviderPublishResult;
  fetchAnalytics?(config: Record<string, any>): Promise<Record<string, any>> | Record<string, any>;
}

export interface ChannelProviderBindingRecord {
  bindingId: string;
  workspaceId: string;
  channelId: string;
  providerId: string;
  status: "ACTIVE" | "INACTIVE" | "PENDING_AUTH" | "ERROR";
  accountIdentity: ChannelAccountIdentity;
  config: Record<string, any>;
  health: ChannelProviderHealth;
  createdAt: string;
  updatedAt: string;
}

/**
 * Helper function to redact secret values from provider configurations before returning to clients.
 */
export function redactProviderConfig(config: Record<string, any>): Record<string, any> {
  if (!config || typeof config !== "object") return {};
  const redacted: Record<string, any> = { ...config };
  const secretKeywords = ["secret", "apikey", "key", "token", "password", "clientsecret", "accesstoken", "refreshtoken", "auth"];

  for (const k of Object.keys(redacted)) {
    const lowerKey = k.toLowerCase();
    if (secretKeywords.some(sk => lowerKey.includes(sk))) {
      redacted[k] = "[REDACTED]";
    }
  }

  return redacted;
}
