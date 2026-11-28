/**
 * @file ga4-types.ts
 * @description Type definitions and interfaces for the Google Analytics 4 (GA4) Enterprise Connector.
 */

import { ConnectorHealth } from "../core/connector-types";

export interface GA4Credentials {
  propertyId: string;
  apiKey?: string;
  oauthToken?: string;
  isMock: boolean;
  missingCredentials?: string[]; // env/kredensial yang belum di-set (untuk pesan 503 yang jujur)
}

export interface GA4RawData {
  activeUsers: number;
  bounceRate: number;
  sessions: number;
  pageViews: number;
  conversions: number;
  timestamp: string;
}

export interface GA4NormalizedData {
  activeUsers: number;
  bounceRate: number;
  sessions: number;
  pageViews: number;
  conversions: number;
  timestamp: string;
}

export interface GA4Status {
  connected: boolean;
  lastSyncAt: string | null;
  health: ConnectorHealth;
  metrics: {
    latencyMs: number;
    syncCount: number;
    errorCount: number;
  };
}
