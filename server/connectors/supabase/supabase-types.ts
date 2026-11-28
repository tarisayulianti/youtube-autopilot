/**
 * @file supabase-types.ts
 * @description Type definitions and interfaces for the Supabase Enterprise Connector.
 */

import { ConnectorHealth } from "../core/connector-types";

export interface SupabaseCredentials {
  url: string;
  serviceKey?: string;
  isMock: boolean;
  missingCredentials?: string[]; // env/kredensial yang belum di-set (untuk pesan 503 yang jujur)
}

export interface SupabaseRawData {
  databaseSize: number;
  rowsCount: number;
  activeConnections: number;
  apiLatencyMs: number;
  timestamp: string;
}

export interface SupabaseNormalizedData {
  databaseSize: number;
  rowsCount: number;
  activeConnections: number;
  apiLatencyMs: number;
  timestamp: string;
}

export interface SupabaseStatus {
  connected: boolean;
  lastSyncAt: string | null;
  health: ConnectorHealth;
  metrics: {
    latencyMs: number;
    syncCount: number;
    errorCount: number;
  };
}
