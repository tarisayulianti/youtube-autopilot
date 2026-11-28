/**
 * @file google-types.ts
 * @description Centralized type definitions, enums, and interfaces for the Google Identity Platform.
 */

import { EncryptedSecret } from "../core/secret-manager";

/**
 * Standard OAuth 2.0 Scopes for Google Identity.
 */
export enum GoogleScope {
  OPENID = "openid",
  PROFILE = "https://www.googleapis.com/auth/userinfo.profile",
  EMAIL = "https://www.googleapis.com/auth/userinfo.email",
}

/**
 * Health statuses for the platform and individual pipelines.
 */
export type GoogleHealthStatusType = "HEALTHY" | "DEGRADED" | "DISCONNECTED";

/**
 * Token refresh capability indicator.
 */
export type RefreshHealthStatus = "EXCELLENT" | "WARNING" | "FAILED";

/**
 * Quota consumption indicators.
 */
export type QuotaHealthStatus = "EXCELLENT" | "LIMIT_WARNING" | "EXHAUSTED";

/**
 * Security audit event severity levels.
 */
export type AuditSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

/**
 * Category of security watchdog incidents.
 */
export enum WatchdogCategory {
  EXPIRED_TOKEN = "EXPIRED_TOKEN",
  REPLAY_ATTACK = "REPLAY_ATTACK",
  INVALID_PKCE = "INVALID_PKCE",
  NONCE_FAILURE = "NONCE_FAILURE",
  STATE_FAILURE = "STATE_FAILURE",
  REDIRECT_MISMATCH = "REDIRECT_MISMATCH",
  REFRESH_LOOP = "REFRESH_LOOP",
  CLOCK_DRIFT = "CLOCK_DRIFT",
  SCOPE_LOSS = "SCOPE_LOSS",
  CREDENTIAL_CORRUPTION = "CREDENTIAL_CORRUPTION",
  ENCRYPTION_FAILURE = "ENCRYPTION_FAILURE",
  OAUTH_CONNECT_ERROR = "OAUTH_CONNECT_ERROR",
  OAUTH_CALLBACK_ERROR = "OAUTH_CALLBACK_ERROR",
}

/**
 * Structure of tokens held by the platform.
 */
export interface GoogleTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number; // epoch timestamp ms
  idToken?: string;
  scope?: string;
  tokenType?: string;
}

/**
 * Safe encrypted envelope for tokens.
 */
export interface EncryptedGoogleTokens {
  accessToken: EncryptedSecret;
  refreshToken?: EncryptedSecret;
  expiresAt: number;
  idToken?: EncryptedSecret;
}

/**
 * Normalized Google Profile Identity.
 */
export interface GoogleUserProfile {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  verifiedEmail: boolean;
  locale?: string;
  timezone?: string;
  hd?: string; // Hosted domain (if Google Workspace account)
}

/**
 * Google Active Session State interface.
 */
export interface GoogleSessionState {
  isConnected: boolean;
  connectedAt?: string;
  lastSyncedAt?: string;
  profile?: GoogleUserProfile;
  encryptedTokens?: EncryptedGoogleTokens;
  pkceVerifier?: string;
  state?: string;
  nonce?: string;
  scopes?: string[];
  lastRefreshStatus?: "SUCCESS" | "FAILED" | "PENDING" | "NEVER";
  /**
   * K5: epoch sesi dashboard. Dinaikkan tiap disconnect Google; token cookie
   * session yang diterbitkan dengan epoch lama langsung tidak berlaku.
   */
  authEpoch?: number;
}

/**
 * Watchdog Security Incident report format.
 */
export interface WatchdogIncident {
  id: string;
  timestamp: string; // ISO 8601
  severity: AuditSeverity;
  category: WatchdogCategory;
  message: string;
  context?: any;
}

/**
 * Comprehensive health status record.
 */
export interface GoogleHealthReport {
  status: GoogleHealthStatusType;
  isConnected: boolean;
  tokenAgeMinutes: number;
  refreshHealth: RefreshHealthStatus;
  quotaHealth: QuotaHealthStatus;
  lastSyncAt?: string;
  latencyMs?: number;
  riskScore: number; // 0 (none) to 100 (critical threat)
  errors: string[];
  warnings: string[];
}

/**
 * Historical system and user-triggered audit logging model.
 */
export interface GoogleAuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  status: "SUCCESS" | "FAILURE";
  correlationId: string;
  details?: string;
}
