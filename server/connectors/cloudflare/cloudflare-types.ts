/**
 * @file cloudflare-types.ts
 * @description Type definitions and interfaces for the Cloudflare Enterprise Connector.
 */

import { ConnectorHealth } from "../core/connector-types";

export interface CloudflareCredentials {
  zoneId: string;
  apiToken?: string;
  isMock: boolean;
  missingCredentials?: string[]; // env/kredensial yang belum di-set (untuk pesan 503 yang jujur)
}

export interface CloudflareRawData {
  requestsCount: number;
  cachedPercent: number;
  bandwidthBytes: number;
  threatsBlocked: number;
  timestamp: string;
}

export interface CloudflareNormalizedData {
  requestsCount: number;
  cachedPercent: number;
  bandwidthBytes: number;
  threatsBlocked: number;
  timestamp: string;
}

export interface CloudflareStatus {
  connected: boolean;
  lastSyncAt: string | null;
  health: ConnectorHealth;
  metrics: {
    latencyMs: number;
    syncCount: number;
    errorCount: number;
  };
}
