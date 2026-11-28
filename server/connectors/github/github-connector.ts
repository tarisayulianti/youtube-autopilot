/**
 * @file github-connector.ts
 * @description GitHub Connector implementing the BaseConnector class.
 */

import { BaseConnector } from "../core/connector-base";
import { ConnectionState, CredentialState, Capability, ConnectorHealth } from "../core/connector-types";
import { ConnectorRegistry } from "../core/connector-registry";
import { ConnectorNotConfiguredError } from "../core/connector-errors";
import { GitHubService } from "./github-service";
import { GitHubNormalizer } from "./github-normalizer";
import { GitHubWatchdog } from "./github-watchdog";
import { GitHubCredentials, GitHubRawData, GitHubNormalizedData } from "./github-types";
import { EntityMapper, EntityType } from "../normalization/entity-mapper";

export class GitHubConnector extends BaseConnector<GitHubRawData, GitHubNormalizedData> {
  private service = new GitHubService();
  private watchdogInstance = new GitHubWatchdog();

  constructor() {
    super({
      connectorId: "github-enterprise",
      version: "1.0.0",
      capabilities: [Capability.READ_ONLY],
      syncIntervalMs: 15 * 60 * 1000, // 15 mins
    });
  }

  private loadCredentials(): GitHubCredentials {
    const owner = (process.env.GITHUB_OWNER || "").trim();
    const repo = (process.env.GITHUB_REPO || "").trim();
    const personalAccessToken = (process.env.GITHUB_PAT || process.env.GITHUB_TOKEN || "").trim() || undefined;
    const missingCredentials: string[] = [];
    if (!owner) missingCredentials.push("GITHUB_OWNER");
    if (!repo) missingCredentials.push("GITHUB_REPO");
    if (!personalAccessToken) missingCredentials.push("GITHUB_PAT (atau GITHUB_TOKEN)");
    return { owner, repo, personalAccessToken, isMock: missingCredentials.length > 0, missingCredentials };
  }

  public getMissingCredentials(): string[] {
    return this.loadCredentials().missingCredentials;
  }

  public async connect(): Promise<void> {
    const creds = this.loadCredentials();
    if (creds.isMock) {
      this.currentStatus.state = ConnectionState.DISCONNECTED;
      this.currentStatus.credentialState = CredentialState.UNCONFIGURED;
      throw new ConnectorNotConfiguredError("github-enterprise", creds.missingCredentials);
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
    // Rotation logic if token is OAuth based, otherwise noop for static PAT
  }

  public async health(): Promise<ConnectorHealth> {
    const creds = this.loadCredentials();
    if (creds.isMock) {
      return {
        status: "UNKNOWN",
        lastCheckTime: new Date().toISOString(),
        message: `GitHub belum dikonfigurasi — hubungkan kredensial asli dulu: ${creds.missingCredentials.join(", ")}.`,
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
        ? "GitHub connection pipeline is operational." 
        : `GitHub reporting degraded alerts: ${alerts[0]?.message}`,
      consecutiveFailures: 0,
      uptimePercent: null, // Uptime tidak pernah diukur — jangan klaim 100%.
    };
  }

  protected async fetchRaw(): Promise<GitHubRawData> {
    const creds = this.loadCredentials();
    return await this.service.fetchRepoMetadata(creds);
  }

  protected async normalize(raw: GitHubRawData): Promise<GitHubNormalizedData> {
    return GitHubNormalizer.normalize(raw);
  }

  protected async validate(normalized: GitHubNormalizedData): Promise<boolean> {
    return GitHubNormalizer.validate(normalized);
  }

  protected async watchdog(): Promise<void> {
    const creds = this.loadCredentials();
    const currentData = await this.service.fetchRepoMetadata(creds);
    this.watchdogInstance.audit(currentData);
  }

  public getWatchdogAlerts() {
    return this.watchdogInstance.getAlerts();
  }
}

// Auto-register with Registry
try {
  const registry = ConnectorRegistry.getInstance();
  if (!registry.get("github-enterprise")) {
    registry.register(new GitHubConnector());
    console.log("[GITHUB_CONNECTOR] Registered with ConnectorRegistry.");
  }
} catch (err: any) {
  console.warn("[GITHUB_CONNECTOR] Failed registration:", err.message);
}
