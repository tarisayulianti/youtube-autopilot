/**
 * @file ga4-connector.ts
 * @description GA4 Connector implementing the BaseConnector class.
 */

import { BaseConnector } from "../core/connector-base";
import { ConnectionState, CredentialState, Capability, ConnectorHealth } from "../core/connector-types";
import { ConnectorRegistry } from "../core/connector-registry";
import { ConnectorNotConfiguredError } from "../core/connector-errors";
import { GA4Service } from "./ga4-service";
import { GA4Normalizer } from "./ga4-normalizer";
import { GA4Watchdog } from "./ga4-watchdog";
import { GA4Credentials, GA4RawData, GA4NormalizedData } from "./ga4-types";
import { EntityMapper, EntityType } from "../normalization/entity-mapper";

export class GA4Connector extends BaseConnector<GA4RawData, GA4NormalizedData> {
  private service = new GA4Service();
  private watchdogInstance = new GA4Watchdog();

  constructor() {
    super({
      connectorId: "google-analytics-4",
      version: "1.0.0",
      capabilities: [Capability.READ_ONLY],
      syncIntervalMs: 15 * 60 * 1000, // 15 mins
    });
  }

  private loadCredentials(): GA4Credentials {
    const propertyId = (process.env.GA4_PROPERTY_ID || "").trim();
    const apiKey = (process.env.GA4_API_KEY || "").trim() || undefined;
    const oauthToken = (process.env.GA4_OAUTH_TOKEN || "").trim() || undefined;
    const missingCredentials: string[] = [];
    if (!propertyId) missingCredentials.push("GA4_PROPERTY_ID");
    if (!apiKey && !oauthToken) missingCredentials.push("GA4_API_KEY atau GA4_OAUTH_TOKEN");
    return { propertyId, apiKey, oauthToken, isMock: missingCredentials.length > 0, missingCredentials };
  }

  public getMissingCredentials(): string[] {
    return this.loadCredentials().missingCredentials;
  }

  public async connect(): Promise<void> {
    const creds = this.loadCredentials();
    if (creds.isMock) {
      this.currentStatus.state = ConnectionState.DISCONNECTED;
      this.currentStatus.credentialState = CredentialState.UNCONFIGURED;
      throw new ConnectorNotConfiguredError("google-analytics-4", creds.missingCredentials);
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
        message: `Google Analytics 4 belum dikonfigurasi — hubungkan kredensial asli dulu: ${creds.missingCredentials.join(", ")}.`,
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
        ? "GA4 Analytics connection pipeline is operational." 
        : `GA4 Analytics reporting degraded alerts: ${alerts[0]?.message}`,
      consecutiveFailures: 0,
      uptimePercent: null, // Uptime tidak pernah diukur — jangan klaim 100%.
    };
  }

  protected async fetchRaw(): Promise<GA4RawData> {
    const creds = this.loadCredentials();
    return await this.service.fetchAnalytics(creds);
  }

  protected async normalize(raw: GA4RawData): Promise<GA4NormalizedData> {
    return GA4Normalizer.normalize(raw);
  }

  protected async validate(normalized: GA4NormalizedData): Promise<boolean> {
    return GA4Normalizer.validate(normalized);
  }

  protected async watchdog(): Promise<void> {
    const creds = this.loadCredentials();
    const currentData = await this.service.fetchAnalytics(creds);
    this.watchdogInstance.audit(currentData);
  }

  public getWatchdogAlerts() {
    return this.watchdogInstance.getAlerts();
  }
}

// Auto-register with Registry
try {
  const registry = ConnectorRegistry.getInstance();
  if (!registry.get("google-analytics-4")) {
    registry.register(new GA4Connector());
    console.log("[GA4_CONNECTOR] Registered with ConnectorRegistry.");
  }
} catch (err: any) {
  console.warn("[GA4_CONNECTOR] Failed registration:", err.message);
}
