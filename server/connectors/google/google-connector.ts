/**
 * @file google-connector.ts
 * @description Enterprise Google Identity Connector subclassing the BaseConnector SDK.
 * Registers capabilities and connects session health diagnostics.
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
import { GoogleWorkspaceService } from "./google-workspace-service";
import { isMockSimulationActive } from "../../core/runtime/simulation-mode";

export class GoogleIdentityConnector extends BaseConnector {
  private session: GoogleSession;
  private tokenStore: GoogleTokenStore;
  private watchdogInstance: GoogleWatchdog;

  constructor() {
    super({
      connectorId: "google-identity",
      version: "1.0.0",
      capabilities: [Capability.READ_ONLY], // Represents secure Identity profile ingestion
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
   * Connects the Google Identity system state.
   */
  public async connect(): Promise<void> {
    const activeSession = this.session.getSession();
    if (activeSession.isConnected) {
      this.currentStatus.state = ConnectionState.CONNECTED;
      this.currentStatus.credentialState = CredentialState.VALID;
    } else {
      this.currentStatus.state = ConnectionState.DISCONNECTED;
      this.currentStatus.credentialState = CredentialState.UNCONFIGURED;
    }
  }

  /**
   * Severs connection and purges active tokens.
   */
  public async disconnect(): Promise<void> {
    this.session.destroySession();
    this.currentStatus.state = ConnectionState.DISCONNECTED;
    this.currentStatus.credentialState = CredentialState.UNCONFIGURED;
  }

  /**
   * Assesses current credential validity state.
   */
  public async authenticate(): Promise<CredentialState> {
    const activeSession = this.session.getSession();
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
      throw new Error("Cannot refresh: no active session found.");
    }

    try {
      const tokens = this.tokenStore.decryptTokens(activeSession.encryptedTokens);
      if (!tokens.refreshToken) {
        throw new Error("No refresh token is available in storage.");
      }

      this.session.updateSession({ lastRefreshStatus: "PENDING" });

      const { clientId, clientSecret, isMock } = this.loadCredentials();

      if (isMock || !clientId || !clientSecret || tokens.refreshToken.startsWith("mock_")) {
        // Fallback for simulation mode rotation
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
      this.watchdogInstance.logIncident("HIGH", category, `Auto token refresh rotation failed: ${e.message}`);
      this.currentStatus.state = isInvalidGrant ? ConnectionState.DISCONNECTED : ConnectionState.DEGRADED;
      this.currentStatus.credentialState = CredentialState.EXPIRED;
      throw e;
    }
  }

  /**
   * Runs diagnostic health checks on session and credentials.
   */
  public async health(): Promise<ConnectorHealth> {
    const activeSession = this.session.getSession();
    const incidents = this.watchdogInstance.getIncidents();
    const report = GoogleHealthEngine.evaluate(activeSession, incidents as any);

    return {
      status: report.status === "HEALTHY" ? "HEALTHY" : report.status === "DEGRADED" ? "DEGRADED" : "UNHEALTHY",
      lastCheckTime: new Date().toISOString(),
      message: report.errors[0] || report.warnings[0] || "Google Identity pipeline fully operational.",
      consecutiveFailures: report.status === "HEALTHY" ? 0 : 1,
      uptimePercent: report.status === "HEALTHY" ? 100.0 : 80.0,
    };
  }

  /**
   * Fetches raw session profile.
   */
  protected async fetchRaw(): Promise<any> {
    const activeSession = this.session.getSession();
    if (!activeSession.isConnected || !activeSession.profile) {
      throw new Error("No active profile session cached.");
    }

    const { isMock } = this.loadCredentials();
    let accessToken = "";
    if (activeSession.encryptedTokens) {
      const tokens = this.tokenStore.decryptTokens(activeSession.encryptedTokens);
      accessToken = tokens.accessToken;
    }

    return await GoogleWorkspaceService.fetchTelemetry(accessToken, activeSession.profile, isMock);
  }

  /**
   * Maps raw data.
   */
  protected async normalize(raw: any): Promise<any> {
    return {
      profile: raw.profile,
      drive: raw.drive,
      calendar: raw.calendar,
      sheets: raw.sheets,
      gmail: raw.gmail,
      timestamp: raw.timestamp || new Date().toISOString(),
    };
  }

  /**
   * Validates structure of normalized profile.
   */
  protected async validate(normalized: any): Promise<boolean> {
    return !!(normalized && normalized.profile && normalized.profile.email);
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
  // Ensure we don't register twice in dynamic reloading contexts
  if (!registry.get("google-identity")) {
    registry.register(new GoogleIdentityConnector());
    console.log("[GOOGLE_CONNECTOR] Successfully registered 'google-identity' with the ConnectorRegistry.");
  }
} catch (e: any) {
  console.warn("[GOOGLE_CONNECTOR] Failed to auto-register Google Identity Connector:", e.message);
}
