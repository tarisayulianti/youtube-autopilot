/**
 * @file stripe-connector.ts
 * @description Stripe Connector implementing the BaseConnector class.
 */

import { BaseConnector } from "../core/connector-base";
import { ConnectionState, CredentialState, Capability, ConnectorHealth } from "../core/connector-types";
import { ConnectorRegistry } from "../core/connector-registry";
import { ConnectorNotConfiguredError } from "../core/connector-errors";
import { StripeService } from "./stripe-service";
import { StripeNormalizer } from "./stripe-normalizer";
import { StripeWatchdog } from "./stripe-watchdog";
import { StripeCredentials, StripeRawData, StripeNormalizedData } from "./stripe-types";
import { EntityMapper, EntityType } from "../normalization/entity-mapper";

export class StripeConnector extends BaseConnector<StripeRawData, StripeNormalizedData> {
  private service = new StripeService();
  private watchdogInstance = new StripeWatchdog();

  constructor() {
    super({
      connectorId: "stripe-enterprise",
      version: "1.0.0",
      capabilities: [Capability.READ_ONLY],
      syncIntervalMs: 15 * 60 * 1000, // 15 mins
    });
  }

  private loadCredentials(): StripeCredentials {
    const apiKey = (process.env.STRIPE_SECRET_KEY || "").trim() || undefined;
    const missingCredentials: string[] = [];
    if (!apiKey) missingCredentials.push("STRIPE_SECRET_KEY");
    return { apiKey, isMock: missingCredentials.length > 0, missingCredentials };
  }

  public getMissingCredentials(): string[] {
    return this.loadCredentials().missingCredentials;
  }

  public async connect(): Promise<void> {
    const creds = this.loadCredentials();
    if (creds.isMock) {
      this.currentStatus.state = ConnectionState.DISCONNECTED;
      this.currentStatus.credentialState = CredentialState.UNCONFIGURED;
      throw new ConnectorNotConfiguredError("stripe-enterprise", creds.missingCredentials);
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
        message: `Stripe belum dikonfigurasi — hubungkan kredensial asli dulu: ${creds.missingCredentials.join(", ")}.`,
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
        ? "Stripe payment pipeline is operational." 
        : `Stripe reporting degraded alerts: ${alerts[0]?.message}`,
      consecutiveFailures: 0,
      uptimePercent: null, // Uptime tidak pernah diukur — jangan klaim 100%.
    };
  }

  protected async fetchRaw(): Promise<StripeRawData> {
    const creds = this.loadCredentials();
    return await this.service.fetchRevenueMetrics(creds);
  }

  protected async normalize(raw: StripeRawData): Promise<StripeNormalizedData> {
    return StripeNormalizer.normalize(raw);
  }

  protected async validate(normalized: StripeNormalizedData): Promise<boolean> {
    return StripeNormalizer.validate(normalized);
  }

  protected async watchdog(): Promise<void> {
    const creds = this.loadCredentials();
    const currentData = await this.service.fetchRevenueMetrics(creds);
    this.watchdogInstance.audit(currentData);
  }

  public getWatchdogAlerts() {
    return this.watchdogInstance.getAlerts();
  }
}

// Auto-register with Registry
try {
  const registry = ConnectorRegistry.getInstance();
  if (!registry.get("stripe-enterprise")) {
    registry.register(new StripeConnector());
    console.log("[STRIPE_CONNECTOR] Registered with ConnectorRegistry.");
  }
} catch (err: any) {
  console.warn("[STRIPE_CONNECTOR] Failed registration:", err.message);
}
