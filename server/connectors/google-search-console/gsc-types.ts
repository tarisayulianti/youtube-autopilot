/**
 * @file gsc-types.ts
 * @description Type definitions and interfaces for the Google Search Console (GSC) Enterprise Connector.
 */

import { ConnectorHealth } from "../core/connector-types";

export interface GSCCredentials {
  siteUrl: string;
  apiKey?: string;
  oauthToken?: string;
  isMock: boolean;
  missingCredentials?: string[]; // env/kredensial yang belum di-set (untuk pesan 503 yang jujur)
}

export interface GSCRawData {
  clicks: number;
  impressions: number;
  averagePosition: number;
  ctr: number;
  timestamp: string;
}

export interface GSCNormalizedData {
  clicks: number;
  impressions: number;
  averagePosition: number;
  ctr: number;
  timestamp: string;
}

export interface GSCStatus {
  connected: boolean;
  lastSyncAt: string | null;
  health: ConnectorHealth;
  metrics: {
    latencyMs: number;
    syncCount: number;
    errorCount: number;
  };
}
