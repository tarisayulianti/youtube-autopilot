/**
 * @file cloudflare-connector.ts
 * @description Cloudflare Connector implementing the BaseConnector class.
 */

import { BaseConnector } from "../core/connector-base";
import { ConnectionState, CredentialState, Capability, ConnectorHealth } from "../core/connector-types";
import { ConnectorRegistry } from "../core/connector-registry";
import { ConnectorNotConfiguredError } from "../core/connector-errors";
import { CloudflareService } from "./cloudflare-service";
import { CloudflareNormalizer } from "./cloudflare-normalizer";
import { CloudflareWatchdog } from "./cloudflare-watchdog";
import { CloudflareCredentials, CloudflareRawData, CloudflareNormalizedData } from "./cloudflare-types";
import { EntityMapper, EntityType } from "../normalization/entity-mapper";

export class CloudflareConnector extends BaseConnector<CloudflareRawData, CloudflareNormalizedData> {
  private service = new CloudflareService();
  private watchdogInstance = new CloudflareWatchdog();

  constructor() {
    super({
      connectorId: "cloudflare-enterprise",
      version: "1.0.0",
      capabilities: [Capability.READ_ONLY],
      syncIntervalMs: 15 * 60 * 1000, // 15 mins
    });
  }

  private loadCredentials(): CloudflareCredentials {
    const zoneId = (process.env.CLOUDFLARE_ZONE_ID || "").trim();
    const apiToken = (process.env.CLOUDFLARE_API_TOKEN || "").trim() || undefined;
    const missingCredentials: string[] = [];
    if (!zoneId) missingCredentials.push("CLOUDFLARE_ZONE_ID");
    if (!apiToken) missingCredentials.push("CLOUDFLARE_API_TOKEN");
    return { zoneId, apiToken, isMock: missingCredentials.length > 0, missingCredentials };
  }

  public getMissingCredentials(): string[] {
    return this.loadCredentials().missingCredentials;
  }

  public async connect(): Promise<void> {
    const creds = this.loadCredentials();
    if (creds.isMock) {
      this.currentStatus.state = ConnectionState.DISCONNECTED;
      this.currentStatus.credentialState = CredentialState.UNCONFIGURED;
      throw new ConnectorNotConfiguredError("cloudflare-enterprise", creds.missingCredentials);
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
        message: `Cloudflare belum dikonfigurasi — hubungkan kredensial asli dulu: ${creds.missingCredentials.join(", ")}.`,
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
        ? "Cloudflare connection pipeline is operational." 
        : `Cloudflare reporting degraded alerts: ${alerts[0]?.message}`,
      consecutiveFailures: 0,
      uptimePercent: null, // Uptime tidak pernah diukur — jangan klaim 100%.
    };
  }

  protected async fetchRaw(): Promise<CloudflareRawData> {
    const creds = this.loadCredentials();
    return await this.service.fetchZoneMetrics(creds);
  }

  protected async normalize(raw: CloudflareRawData): Promise<CloudflareNormalizedData> {
    return CloudflareNormalizer.normalize(raw);
  }

  protected async validate(normalized: CloudflareNormalizedData): Promise<boolean> {
    return CloudflareNormalizer.validate(normalized);
  }

  protected async watchdog(): Promise<void> {
    const creds = this.loadCredentials();
    const currentData = await this.service.fetchZoneMetrics(creds);
    this.watchdogInstance.audit(currentData);
  }

  public getWatchdogAlerts() {
    return this.watchdogInstance.getAlerts();
  }
}

// Auto-register with Registry
try {
  const registry = ConnectorRegistry.getInstance();
  if (!registry.get("cloudflare-enterprise")) {
    registry.register(new CloudflareConnector());
    console.log("[CLOUDFLARE_CONNECTOR] Registered with ConnectorRegistry.");
  }
} catch (err: any) {
  console.warn("[CLOUDFLARE_CONNECTOR] Failed registration:", err.message);
}
