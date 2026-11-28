/**
 * @file connector-types.ts
 * @description Canonical type definitions for the Enterprise Connector SDK.
 */

export enum ConnectionState {
  DISCONNECTED = "DISCONNECTED",
  CONNECTING = "CONNECTING",
  CONNECTED = "CONNECTED",
  DEGRADED = "DEGRADED",
  SUSPENDED = "SUSPENDED",
  FAULTED = "FAULTED",
}

export enum CredentialState {
  UNCONFIGURED = "UNCONFIGURED",
  VALID = "VALID",
  EXPIRED = "EXPIRED",
  REVOKED = "REVOKED",
  STALE = "STALE",
}

export enum Capability {
  READ_ONLY = "READ_ONLY",
  WRITE_ONLY = "WRITE_ONLY",
  READ_WRITE = "READ_WRITE",
  BATCH_INGEST = "BATCH_INGEST",
  STREAMING = "STREAMING",
  WEBHOOK = "WEBHOOK",
}

export interface ConnectorHealth {
  status: "HEALTHY" | "DEGRADED" | "UNHEALTHY" | "UNKNOWN";
  lastCheckTime: string; // ISO 8601
  message: string;
  consecutiveFailures: number;
  uptimePercent: number | null; // null = uptime tidak pernah diukur (jangan klaim 100%).
}

export interface ConnectorMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: string; // ISO 8601
}

export interface ConnectorStatus {
  connectorId: string;
  version: string;
  state: ConnectionState;
  credentialState: CredentialState;
  capabilities: Capability[];
  health: ConnectorHealth;
  lastSuccessfulSync: string | null; // ISO 8601
  nextScheduledSync: string | null; // ISO 8601
}

export interface NormalizedEntity {
  entityId: string;
  type: string;
  checksum: string;
  data: Record<string, any>;
  normalizedAt: string; // ISO 8601
}

export interface WatchdogReport {
  connectorId: string;
  timestamp: string; // ISO 8601
  status: "OK" | "ALERT" | "TERMINATED";
  activeFetches: number;
  cpuUsagePercent: number;
  memoryUsageMb: number;
  latencyAvgMs: number;
  failureRatePercent: number;
  triggeredRules: string[];
}
