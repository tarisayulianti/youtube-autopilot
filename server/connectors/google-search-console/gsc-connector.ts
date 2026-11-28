/**
 * @file gsc-connector.ts
 * @description Google Search Console Connector implementing the BaseConnector class.
 */

import { BaseConnector } from "../core/connector-base";
import { ConnectionState, CredentialState, Capability, ConnectorHealth } from "../core/connector-types";
import { ConnectorRegistry } from "../core/connector-registry";
import { ConnectorNotConfiguredError } from "../core/connector-errors";
import { GSCService } from "./gsc-service";
import { GSCNormalizer } from "./gsc-normalizer";
import { GSCWatchdog } from "./gsc-watchdog";
import { GSCCredentials, GSCRawData, GSCNormalizedData } from "./gsc-types";
import { EntityMapper, EntityType } from "../normalization/entity-mapper";

export class GSCConnector extends BaseConnector<GSCRawData, GSCNormalizedData> {
  private service = new GSCService();
  private watchdogInstance = new GSCWatchdog();

  constructor() {
    super({
      connectorId: "google-search-console",
      version: "1.0.0",
      capabilities: [Capability.READ_ONLY],
      syncIntervalMs: 15 * 60 * 1000, // 15 mins
    });
  }

  private loadCredentials(): GSCCredentials {
    const siteUrl = (process.env.GSC_SITE_URL || "").trim();
    const apiKey = (process.env.GSC_API_KEY || "").trim() || undefined;
    const oauthToken = (process.env.GSC_OAUTH_TOKEN || "").trim() || undefined;
    const missingCredentials: string[] = [];
    if (!siteUrl) missingCredentials.push("GSC_SITE_URL");
    if (!apiKey && !oauthToken) missingCredentials.push("GSC_API_KEY atau GSC_OAUTH_TOKEN");
    return { siteUrl, apiKey, oauthToken, isMock: missingCredentials.length > 0, missingCredentials };
  }

  public getMissingCredentials(): string[] {
    return this.loadCredentials().missingCredentials;
  }

  public async connect(): Promise<void> {
    const creds = this.loadCredentials();
    if (creds.isMock) {
      this.currentStatus.state = ConnectionState.DISCONNECTED;
      this.currentStatus.credentialState = CredentialState.UNCONFIGURED;
      throw new ConnectorNotConfiguredError("google-search-console", creds.missingCredentials);
    }
    this.currentStatus.state = ConnectionState.CONNECTED;
    this.currentStatus.credentialState = CredentialState.VALID;
  }

  public async disconnect(): Promise<void> {
    this.currentStatus.state = ConnectionState.DISCONNECTED;
    this.currentStatus.credentialState = CredentialState.UNCONFIGURED;
  }

  public async authenticate(): Promise<CredentialState> {
    const creds = this.loadCredentials();
    // Jujur: tanpa kredensial asli = UNCONFIGURED, bukan VALID.
    return creds.isMock ? CredentialState.UNCONFIGURED : CredentialState.VALID;
  }

  public async refresh(): Promise<void> {
    // Rotation logic if token is OAuth based, otherwise noop for static api-key
  }

  public async health(): Promise<ConnectorHealth> {
    const creds = this.loadCredentials();
    if (creds.isMock) {
      return {
        status: "UNKNOWN",
        lastCheckTime: new Date().toISOString(),
        message: `Google Search Console belum dikonfigurasi — hubungkan kredensial asli dulu: ${creds.missingCredentials.join(", ")}.`,
        consecutiveFailures: 0,
        uptimePercent: null,
      };
    }
    const alerts = this.watchdogInstance.getAlerts();
    const status = alerts.some(a => a.severity === "CRITICAL") ? "UNHEALTHY" : "HEALTHY";
    
    return {
      status,
      lastCheckTime: new Date().toISOString(),
      message: status === "HEALTHY" 
        ? "GSC Search Console connection pipeline is operational." 
        : `GSC Analytics reporting degraded alerts: ${alerts[0]?.message}`,
      consecutiveFailures: 0,
      uptimePercent: null, // Uptime tidak pernah diukur — jangan klaim 100%.
    };
  }

  protected async fetchRaw(): Promise<GSCRawData> {
    const creds = this.loadCredentials();
    return await this.service.fetchSearchPerformance(creds);
  }

  protected async normalize(raw: GSCRawData): Promise<GSCNormalizedData> {
    return GSCNormalizer.normalize(raw);
  }

  protected async validate(normalized: GSCNormalizedData): Promise<boolean> {
    return GSCNormalizer.validate(normalized);
  }

  protected async watchdog(): Promise<void> {
    const creds = this.loadCredentials();
    const currentData = await this.service.fetchSearchPerformance(creds);
    this.watchdogInstance.audit(currentData);
  }

  public getWatchdogAlerts() {
    return this.watchdogInstance.getAlerts();
  }
}

// Auto-register with Registry
try {
  const registry = ConnectorRegistry.getInstance();
  if (!registry.get("google-search-console")) {
    registry.register(new GSCConnector());
    console.log("[GSC_CONNECTOR] Registered with ConnectorRegistry.");
  }
} catch (err: any) {
  console.warn("[GSC_CONNECTOR] Failed registration:", err.message);
}
