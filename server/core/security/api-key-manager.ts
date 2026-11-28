/**
 * @file api-key-manager.ts
 * @description API Key Credential Management Engine with scopes, quotas, usage tracking, and revocation.
 */

import { SecurityPermission } from "./rbac-engine";

export interface ApiKeyRecord {
  keyId: string;
  name: string;
  keyPrefix: string;
  secretHash: string;
  scopes: SecurityPermission[];
  createdAt: string;
  expiresAt?: string;
  rateLimitPerMin: number;
  monthlyQuota: number;
  currentMonthUsage: number;
  revoked: boolean;
  lastUsedAt?: string;
  lastUsedIp?: string;
}

class ApiKeyManager {
  private static instance: ApiKeyManager;
  private apiKeys: Map<string, ApiKeyRecord> = new Map();

  private constructor() {
    this.seedInitialKeys();
  }

  public static getInstance(): ApiKeyManager {
    if (!ApiKeyManager.instance) {
      ApiKeyManager.instance = new ApiKeyManager();
    }
    return ApiKeyManager.instance;
  }

  public getApiKeys(): ApiKeyRecord[] {
    return Array.from(this.apiKeys.values());
  }

  public createApiKey(name: string, scopes: SecurityPermission[], rateLimitPerMin: number = 60, monthlyQuota: number = 10000): { keyRecord: ApiKeyRecord; rawSecret: string } {
    const keyId = `key-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const randomHex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    const rawSecret = `pk_live_${randomHex}`;
    const keyPrefix = rawSecret.slice(0, 12) + "...";

    const keyRecord: ApiKeyRecord = {
      keyId,
      name,
      keyPrefix,
      secretHash: `hash_${randomHex.slice(-12)}`,
      scopes,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 365 * 86400000).toISOString(),
      rateLimitPerMin,
      monthlyQuota,
      currentMonthUsage: 0,
      revoked: false
    };

    this.apiKeys.set(keyId, keyRecord);
    return { keyRecord, rawSecret };
  }

  public revokeKey(keyId: string): boolean {
    const key = this.apiKeys.get(keyId);
    if (key) {
      key.revoked = true;
      return true;
    }
    return false;
  }

  public recordUsage(keyId: string, ip: string): boolean {
    const key = this.apiKeys.get(keyId);
    if (key && !key.revoked) {
      key.currentMonthUsage++;
      key.lastUsedAt = new Date().toISOString();
      key.lastUsedIp = ip;
      return true;
    }
    return false;
  }

  private seedInitialKeys() {
    const k1: ApiKeyRecord = {
      keyId: "key-prod-001",
      name: "YouTube Resumable Uploader Service",
      keyPrefix: "pk_live_yt_u...",
      secretHash: "hash_yt_u8912",
      scopes: ["publish_video", "export_reports", "view_analytics"],
      createdAt: new Date(Date.now() - 864000000).toISOString(),
      rateLimitPerMin: 120,
      monthlyQuota: 50000,
      currentMonthUsage: 1420,
      revoked: false,
      lastUsedAt: new Date(Date.now() - 300000).toISOString(),
      lastUsedIp: "10.128.0.4"
    };

    const k2: ApiKeyRecord = {
      keyId: "key-prod-002",
      name: "Analytics Aggregator M2M Token",
      keyPrefix: "pk_live_ana_...",
      secretHash: "hash_ana_9812",
      scopes: ["view_analytics", "export_reports"],
      createdAt: new Date(Date.now() - 432000000).toISOString(),
      rateLimitPerMin: 300,
      monthlyQuota: 100000,
      currentMonthUsage: 8940,
      revoked: false,
      lastUsedAt: new Date(Date.now() - 120000).toISOString(),
      lastUsedIp: "10.128.0.5"
    };

    this.apiKeys.set(k1.keyId, k1);
    this.apiKeys.set(k2.keyId, k2);
  }
}

export const apiKeyManager = ApiKeyManager.getInstance();
