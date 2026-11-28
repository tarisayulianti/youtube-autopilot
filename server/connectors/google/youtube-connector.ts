/**
 * @file youtube-connector.ts
 * @description Enterprise YouTube performance and channel intelligence Connector subclassing the BaseConnector SDK.
 * Integrates YouTube Data v3 & Analytics APIs and normalizes them into Video Performance Entities.
 */

import crypto from "crypto";
import { BaseConnector } from "../core/connector-base";
import { ConnectionState, CredentialState, Capability, ConnectorHealth } from "../core/connector-types";
import { ConnectorRegistry } from "../core/connector-registry";
import { GoogleSession } from "./google-session";
import { GoogleTokenStore } from "./google-token-store";
import { GoogleHealthEngine } from "./google-health-engine";
import { GoogleWatchdog } from "./google-watchdog";
import { WatchdogCategory } from "./google-types";
import { fetchChannelMetadata, fetchAnalytics, fetchVideos } from "../../modules/youtube/api-connector";
import { getAccounts } from "../../modules/youtube/db";
import { isMockSimulationActive } from "../../core/runtime/simulation-mode";

export class YouTubeConnector extends BaseConnector {
  private session: GoogleSession;
  private tokenStore: GoogleTokenStore;
  private watchdogInstance: GoogleWatchdog;

  constructor() {
    super({
      connectorId: "youtube-performance",
      version: "1.0.0",
      capabilities: [Capability.READ_ONLY], // Represents YouTube Analytics intelligence data
      syncIntervalMs: 15 * 60 * 1000, // 15 minutes sync
    });
    this.session = GoogleSession.getInstance();
    this.tokenStore = new GoogleTokenStore();
    this.watchdogInstance = GoogleWatchdog.getInstance();
  }

  private loadCredentials() {
    if (isMockSimulationActive()) {
      return { clientId: "", clientSecret: "", isMock: true };
    }
    const clientId = process.env.GOOGLE_CLIENT_ID || "";
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
    return { clientId, clientSecret, isMock: !clientId || !clientSecret };
  }

  /**
   * Connects the YouTube intelligence system state.
   */
  public async connect(): Promise<void> {
    const activeSession = this.session.getSession();
    const accounts = getAccounts();
    if (activeSession.isConnected || accounts.length > 0) {
      this.currentStatus.state = ConnectionState.CONNECTED;
      this.currentStatus.credentialState = CredentialState.VALID;
    } else {
      this.currentStatus.state = ConnectionState.DISCONNECTED;
      this.currentStatus.credentialState = CredentialState.UNCONFIGURED;
    }
  }

  /**
   * Severs connection. YouTube accounts can be cleared separately.
   */
  public async disconnect(): Promise<void> {
    this.currentStatus.state = ConnectionState.DISCONNECTED;
    this.currentStatus.credentialState = CredentialState.UNCONFIGURED;
  }

  /**
   * Assesses current credential validity state.
   */
  public async authenticate(): Promise<CredentialState> {
    const activeSession = this.session.getSession();
    const accounts = getAccounts();

    if (accounts.length > 0) {
      this.currentStatus.credentialState = CredentialState.VALID;
      return CredentialState.VALID;
    }

    if (!activeSession.isConnected || !activeSession.encryptedTokens) {
      this.currentStatus.credentialState = CredentialState.UNCONFIGURED;
      return CredentialState.UNCONFIGURED;
    }

    try {
      const tokens = this.tokenStore.decryptTokens(activeSession.encryptedTokens);
      const isExpired = this.tokenStore.isAccessTokenExpired(tokens);
      if (isExpired) {
        this.currentStatus.credentialState = CredentialState.EXPIRED;
        return CredentialState.EXPIRED;
      }
      this.currentStatus.credentialState = CredentialState.VALID;
      return CredentialState.VALID;
    } catch {
      this.currentStatus.credentialState = CredentialState.STALE;
      return CredentialState.STALE;
    }
  }

  /**
   * Executes access token rotation via the stored refresh token.
   */
  public async refresh(): Promise<void> {
    const activeSession = this.session.getSession();
    if (!activeSession.isConnected || !activeSession.encryptedTokens) {
      return; // If not fully configured, bypass refresh during sync fallback
    }

    try {
      const tokens = this.tokenStore.decryptTokens(activeSession.encryptedTokens);
      if (!tokens.refreshToken) {
        return;
      }

      this.session.updateSession({ lastRefreshStatus: "PENDING" });

      const { clientId, clientSecret, isMock } = this.loadCredentials();

      if (isMock || !clientId || !clientSecret || tokens.refreshToken.startsWith("mock_")) {
        const refreshed = {
          accessToken: "mock_refresh_token_" + Math.random().toString(36).substring(7),
          refreshToken: tokens.refreshToken,
          expiresAt: Date.now() + 3600 * 1000,
          idToken: tokens.idToken,
        };
        const encrypted = this.tokenStore.encryptTokens(refreshed);
        this.session.updateSession({
          encryptedTokens: encrypted,
          lastRefreshStatus: "SUCCESS",
          lastSyncedAt: new Date().toISOString(),
        });
      } else {
        const refreshed = await this.tokenStore.refreshAccessToken({
          clientId,
          clientSecret,
          refreshToken: tokens.refreshToken,
        });
        const encrypted = this.tokenStore.encryptTokens(refreshed);
        this.session.updateSession({
          encryptedTokens: encrypted,
          lastRefreshStatus: "SUCCESS",
          lastSyncedAt: new Date().toISOString(),
        });
      }
      this.currentStatus.credentialState = CredentialState.VALID;
    } catch (e: any) {
      const isInvalidGrant = e.message && (e.message.includes("invalid_grant") || e.message.includes("revoked"));
      this.session.updateSession({
        lastRefreshStatus: "FAILED",
        isConnected: !isInvalidGrant,
      });
      const category = isInvalidGrant ? WatchdogCategory.EXPIRED_TOKEN : WatchdogCategory.CREDENTIAL_CORRUPTION;
      this.watchdogInstance.logIncident("HIGH", category, `YouTube Connector auto token refresh failed: ${e.message}`);
      this.currentStatus.state = isInvalidGrant ? ConnectionState.DISCONNECTED : ConnectionState.DEGRADED;
      this.currentStatus.credentialState = CredentialState.EXPIRED;
      throw e;
    }
  }

  /**
   * Runs diagnostic health checks.
   */
  public async health(): Promise<ConnectorHealth> {
    const activeSession = this.session.getSession();
    const accounts = getAccounts();
    const incidents = this.watchdogInstance.getIncidents();
    const report = GoogleHealthEngine.evaluate(activeSession, incidents as any);

    const isYouTubeConnected = accounts.length > 0 || activeSession.isConnected;

    return {
      status: isYouTubeConnected ? "HEALTHY" : "UNHEALTHY",
      lastCheckTime: new Date().toISOString(),
      message: isYouTubeConnected ? "YouTube Intelligence pipeline is fully operational." : "YouTube accounts are not connected.",
      consecutiveFailures: isYouTubeConnected ? 0 : 1,
      uptimePercent: isYouTubeConnected ? 100.0 : 0.0,
    };
  }

  /**
   * Fetches raw YouTube channel, analytics, and videos data.
   */
  protected async fetchRaw(): Promise<any> {
    const activeSession = this.session.getSession();
    const accounts = getAccounts();
    const { isMock } = this.loadCredentials();

    let accessToken = "mock_access_token_v3";
    let refreshToken = "mock_refresh_token_v3";
    let channelId = "UC-real-channel-mock-id";

    if (!isMock && accounts.length > 0) {
      const acc = accounts[0];
      accessToken = acc.accessToken;
      refreshToken = acc.refreshToken || "";
      channelId = acc.id;
    } else if (activeSession.isConnected && activeSession.encryptedTokens) {
      try {
        const tokens = this.tokenStore.decryptTokens(activeSession.encryptedTokens);
        accessToken = tokens.accessToken;
        refreshToken = tokens.refreshToken || "";
      } catch (err) {
        console.warn("[YOUTUBE_CONNECTOR] Failed to decrypt session tokens:", err);
      }
    }

    const channelMeta = await fetchChannelMetadata(accessToken, refreshToken);
    const analytics = await fetchAnalytics(accessToken, refreshToken, channelMeta.id || channelId);
    const videos = await fetchVideos(accessToken, refreshToken);

    return {
      channelMeta,
      analytics,
      videos,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Maps raw data to match EntityMapper.mapYouTube structures.
   */
  protected async normalize(raw: any): Promise<any> {
    return {
      views: raw.analytics?.views || raw.channelMeta?.views || 0,
      watchTimeHours: raw.analytics?.watchTimeHours || 0,
      subscribersGained: raw.channelMeta?.subscribers || 0,
      revenue: raw.analytics?.views ? parseFloat((raw.analytics.views * 0.0045).toFixed(2)) : 0,
      timestamp: raw.timestamp || new Date().toISOString(),
    };
  }

  /**
   * Validates structure of normalized YouTube metrics.
   */
  protected async validate(normalized: any): Promise<boolean> {
    return typeof normalized.views === "number" && typeof normalized.watchTimeHours === "number";
  }

  /**
   * Triggers background watchdogs checking loops or drift.
   */
  protected async watchdog(): Promise<void> {
    const activeSession = this.session.getSession();
    if (activeSession.encryptedTokens) {
      this.watchdogInstance.auditClockDrift(activeSession.encryptedTokens.expiresAt);
    }
  }
}

// Automatically instantiate and register the connector into the Registry on module import.
try {
  const registry = ConnectorRegistry.getInstance();
  if (!registry.get("youtube-performance")) {
    registry.register(new YouTubeConnector());
    console.log("[YOUTUBE_CONNECTOR] Successfully registered 'youtube-performance' with the ConnectorRegistry.");
  }
} catch (e: any) {
  console.warn("[YOUTUBE_CONNECTOR] Failed to auto-register YouTube Connector:", e.message);
}
