/**
 * @file connector-base.ts
 * @description Abstract base class governing the lifecycle, authentication, 
 * and normalization pipelines of all enterprise connectors.
 */

import { EventEmitter } from "events";
import { 
  ConnectionState, 
  CredentialState, 
  Capability, 
  ConnectorHealth, 
  ConnectorMetric, 
  ConnectorStatus 
} from "./connector-types";
import { TelemetryEnvelope } from "./telemetry-envelope";

export interface ConnectorConfiguration {
  connectorId: string;
  version: string;
  capabilities: Capability[];
  syncIntervalMs: number;
}

export abstract class BaseConnector<TRaw = any, TNormalized = any> extends EventEmitter {
  protected currentStatus: ConnectorStatus;
  protected localMetrics: ConnectorMetric[] = [];
  protected syncTimer: NodeJS.Timeout | null = null;

  constructor(
    public readonly config: ConnectorConfiguration
  ) {
    super();
    this.currentStatus = {
      connectorId: config.connectorId,
      version: config.version,
      state: ConnectionState.DISCONNECTED,
      credentialState: CredentialState.UNCONFIGURED,
      capabilities: config.capabilities,
      health: {
        status: "UNKNOWN",
        lastCheckTime: new Date().toISOString(),
        message: "Connector initialized.",
        consecutiveFailures: 0,
        uptimePercent: null, // Uptime tidak pernah diukur sejak init — jangan klaim 100%.
      },
      lastSuccessfulSync: null,
      nextScheduledSync: null,
    };
  }

  /**
   * Performs baseline connection routines to prepare the remote API context.
   */
  public abstract connect(): Promise<void>;

  /**
   * Gracefully severs remote API contexts.
   */
  public abstract disconnect(): Promise<void>;

  /**
   * Evaluates and updates credentials or authentication handles.
   */
  public abstract authenticate(): Promise<CredentialState>;

  /**
   * Refreshes active credentials or security access tokens.
   */
  public abstract refresh(): Promise<void>;

  /**
   * Runs diagnostic routines, returning a health assessment.
   */
  public abstract health(): Promise<ConnectorHealth>;

  /**
   * Fetches the accumulated internal engine and data processing metrics.
   */
  public metrics(): ConnectorMetric[] {
    return [...this.localMetrics];
  }

  /**
   * Converts raw external data into a standardized domain structure.
   */
  protected abstract normalize(raw: TRaw): Promise<TNormalized>;

  /**
   * Validates structural and semantic data integrity before publishing.
   */
  protected abstract validate(normalized: TNormalized): Promise<boolean>;

  /**
   * Performs standard watchdog evaluations of system state.
   */
  protected abstract watchdog(): Promise<void>;

  /**
   * Retrieves the comprehensive runtime status snapshot of the connector.
   */
  public status(): ConnectorStatus {
    return { ...this.currentStatus };
  }

  /**
   * Standardized, non-blocking orchestration routine that handles 
   * the complete data pipeline lifecycle from fetch to validation.
   */
  public async sync(): Promise<TelemetryEnvelope<TNormalized>> {
    const startTime = Date.now();
    this.emit("syncStart", { connectorId: this.config.connectorId, timestamp: new Date().toISOString() });
    
    try {
      // 1. Core Auth Guard
      const credState = await this.authenticate();
      if (credState === CredentialState.EXPIRED) {
        this.emit("authNeeded", { connectorId: this.config.connectorId });
        await this.refresh();
      }

      // 2. Connectivity Guard
      if (this.currentStatus.state !== ConnectionState.CONNECTED) {
        this.currentStatus.state = ConnectionState.CONNECTING;
        await this.connect();
        this.currentStatus.state = ConnectionState.CONNECTED;
      }

      // 3. Fetch Raw Data
      const rawPayload = await this.fetchRaw();

      // 4. Transform and Normalize
      const normalizedData = await this.normalize(rawPayload);

      // 5. Schema Validation
      const isValid = await this.validate(normalizedData);
      if (!isValid) {
        throw new Error("Ingested telemetry failed schema validation rules.");
      }

      // 6. Run Local Watchdog
      await this.watchdog();

      // 7. Update Sync Indicators
      const endTime = Date.now();
      const latency = endTime - startTime;
      
      this.currentStatus.lastSuccessfulSync = new Date().toISOString();
      this.currentStatus.health.consecutiveFailures = 0;
      this.currentStatus.health.status = "HEALTHY";
      this.currentStatus.health.lastCheckTime = new Date().toISOString();
      this.currentStatus.health.message = `Data synced successfully. Latency: ${latency}ms`;

      this.recordLatencyMetric(latency);

      const envelope: TelemetryEnvelope<TNormalized> = {
        id: crypto.randomUUID ? crypto.randomUUID() : this.generateFailsafeUuid(),
        timestamp: new Date().toISOString(),
        source: "connector_sdk",
        connector: this.config.connectorId,
        version: this.config.version,
        quality: {
          confidence: 1.0,
          freshness: 1.0,
          latencyMs: latency,
          isCached: false,
        },
        payload: normalizedData,
        metadata: {
          schemaVersion: this.config.version,
          correlationId: crypto.randomUUID ? crypto.randomUUID() : this.generateFailsafeUuid(),
        },
      };

      this.emit("syncSuccess", envelope);
      return envelope;
    } catch (error: any) {
      this.currentStatus.health.consecutiveFailures++;
      this.currentStatus.health.status = "DEGRADED";
      this.currentStatus.health.lastCheckTime = new Date().toISOString();
      this.currentStatus.health.message = `Sync failure: ${error.message}`;
      
      this.emit("syncFailure", { connectorId: this.config.connectorId, error: error.message });
      throw error;
    }
  }

  /**
   * Abstract hook to handle raw API retrieval.
   */
  protected abstract fetchRaw(): Promise<TRaw>;

  /**
   * Cleanly disposes of all timers, event listeners, and open network assets.
   */
  public async dispose(): Promise<void> {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
    await this.disconnect();
    this.currentStatus.state = ConnectionState.DISCONNECTED;
    this.removeAllListeners();
  }

  /**
   * Adds or updates a performance metric.
   */
  protected recordLatencyMetric(ms: number): void {
    const metricName = "execution_latency_ms";
    this.localMetrics = this.localMetrics.filter(m => m.name !== metricName);
    this.localMetrics.push({
      name: metricName,
      value: ms,
      unit: "ms",
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Local, robust UUID fallback generator.
   */
  private generateFailsafeUuid(): string {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}
