/**
 * @file supabase-connector.ts
 * @description Supabase Connector implementing the BaseConnector class.
 */

import { BaseConnector } from "../core/connector-base";
import { ConnectionState, CredentialState, Capability, ConnectorHealth } from "../core/connector-types";
import { ConnectorRegistry } from "../core/connector-registry";
import { ConnectorNotConfiguredError } from "../core/connector-errors";
import { SupabaseService } from "./supabase-service";
import { SupabaseNormalizer } from "./supabase-normalizer";
import { SupabaseWatchdog } from "./supabase-watchdog";
import { SupabaseCredentials, SupabaseRawData, SupabaseNormalizedData } from "./supabase-types";
import { EntityMapper, EntityType } from "../normalization/entity-mapper";

export class SupabaseConnector extends BaseConnector<SupabaseRawData, SupabaseNormalizedData> {
  private service = new SupabaseService();
  private watchdogInstance = new SupabaseWatchdog();

  constructor() {
    super({
      connectorId: "supabase-enterprise",
      version: "1.0.0",
      capabilities: [Capability.READ_ONLY],
      syncIntervalMs: 15 * 60 * 1000, // 15 mins
    });
  }

  private loadCredentials(): SupabaseCredentials {
    const url = (process.env.SUPABASE_URL || "").trim();
    const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || "").trim() || undefined;
    const missingCredentials: string[] = [];
    if (!url) missingCredentials.push("SUPABASE_URL");
    if (!serviceKey) missingCredentials.push("SUPABASE_SERVICE_ROLE_KEY (atau SUPABASE_SERVICE_KEY)");
    return { url, serviceKey, isMock: missingCredentials.length > 0, missingCredentials };
  }

  public getMissingCredentials(): string[] {
    return this.loadCredentials().missingCredentials;
  }

  public async connect(): Promise<void> {
    const creds = this.loadCredentials();
    if (creds.isMock) {
      this.currentStatus.state = ConnectionState.DISCONNECTED;
      this.currentStatus.credentialState = CredentialState.UNCONFIGURED;
      throw new ConnectorNotConfiguredError("supabase-enterprise", creds.missingCredentials);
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
        message: `Supabase belum dikonfigurasi — hubungkan kredensial asli dulu: ${creds.missingCredentials.join(", ")}.`,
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
        ? "Supabase connection pipeline is operational." 
        : `Supabase reporting degraded alerts: ${alerts[0]?.message}`,
      consecutiveFailures: 0,
      uptimePercent: null, // Uptime tidak pernah diukur — jangan klaim 100%.
    };
  }

  protected async fetchRaw(): Promise<SupabaseRawData> {
    const creds = this.loadCredentials();
    return await this.service.fetchDbMetrics(creds);
  }

  protected async normalize(raw: SupabaseRawData): Promise<SupabaseNormalizedData> {
    return SupabaseNormalizer.normalize(raw);
  }

  protected async validate(normalized: SupabaseNormalizedData): Promise<boolean> {
    return SupabaseNormalizer.validate(normalized);
  }

  protected async watchdog(): Promise<void> {
    const creds = this.loadCredentials();
    const currentData = await this.service.fetchDbMetrics(creds);
    this.watchdogInstance.audit(currentData);
  }

  public getWatchdogAlerts() {
    return this.watchdogInstance.getAlerts();
  }
}

// Auto-register with Registry
try {
  const registry = ConnectorRegistry.getInstance();
  if (!registry.get("supabase-enterprise")) {
    registry.register(new SupabaseConnector());
    console.log("[SUPABASE_CONNECTOR] Registered with ConnectorRegistry.");
  }
} catch (err: any) {
  console.warn("[SUPABASE_CONNECTOR] Failed registration:", err.message);
}
