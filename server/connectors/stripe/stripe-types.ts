/**
 * @file stripe-types.ts
 * @description Type definitions and interfaces for the Stripe Enterprise Connector.
 */

import { ConnectorHealth } from "../core/connector-types";

export interface StripeCredentials {
  apiKey?: string;
  isMock: boolean;
  missingCredentials?: string[]; // env/kredensial yang belum di-set (untuk pesan 503 yang jujur)
}

export interface StripeRawData {
  mrr: number;
  grossVolume: number;
  activeSubscriptions: number;
  churnRate: number;
  timestamp: string;
}

export interface StripeNormalizedData {
  mrr: number;
  grossVolume: number;
  activeSubscriptions: number;
  churnRate: number;
  timestamp: string;
}

export interface StripeStatus {
  connected: boolean;
  lastSyncAt: string | null;
  health: ConnectorHealth;
  metrics: {
    latencyMs: number;
    syncCount: number;
    errorCount: number;
  };
}
