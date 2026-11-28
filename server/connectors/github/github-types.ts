/**
 * @file github-types.ts
 * @description Type definitions and interfaces for the GitHub Enterprise Connector.
 */

import { ConnectorHealth } from "../core/connector-types";

export interface GitHubCredentials {
  owner: string;
  repo: string;
  personalAccessToken?: string;
  isMock: boolean;
  missingCredentials?: string[]; // env/kredensial yang belum di-set (untuk pesan 503 yang jujur)
}

export interface GitHubRawData {
  commits: number;
  pullRequests: number;
  issues: number;
  workflowsSuccessRate: number;
  timestamp: string;
}

export interface GitHubNormalizedData {
  commits: number;
  pullRequests: number;
  issues: number;
  workflowsSuccessRate: number;
  timestamp: string;
}

export interface GitHubStatus {
  connected: boolean;
  lastSyncAt: string | null;
  health: ConnectorHealth;
  metrics: {
    latencyMs: number;
    syncCount: number;
    errorCount: number;
  };
}
