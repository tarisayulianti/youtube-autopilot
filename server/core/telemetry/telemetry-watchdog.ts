/**
 * @file telemetry-watchdog.ts
 * @description Real-time anomaly detection engine for the Telemetry Bus.
 */

import { TelemetryEnvelope } from "../../connectors/core/telemetry-envelope";

export interface TelemetryWatchdogIncident {
  id: string;
  timestamp: string;
  connectorId: string;
  category: 
    | "DUPLICATE_EVENT" 
    | "LOOPING_DISPATCH" 
    | "CONNECTOR_FLOODING" 
    | "OVERSIZED_PAYLOAD" 
    | "SCHEMA_MISMATCH" 
    | "CLOCK_DRIFT" 
    | "STALE_TELEMETRY";
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message: string;
}

export class TelemetryWatchdog {
  private static incidents: TelemetryWatchdogIncident[] = [];
  private static MAX_INCIDENTS_LIMIT = 500;
  
  // Sliding window trace collections: connectorId -> timestamps array
  private static connectorTimestamps = new Map<string, number[]>();
  // Sliding window payloads trace: connectorId -> array of { timestamp: number, hash: string }
  private static connectorPayloadHashes = new Map<string, { timestamp: number; hash: string }[]>();
  
  // Last seen timestamp for each connector
  private static lastSeenTimestamps = new Map<string, number>();

  private static FLOODING_THRESHOLD_COUNT = 50; // Max 50 events
  private static FLOODING_WINDOW_MS = 10000;    // inside 10 seconds
  
  private static LOOPING_THRESHOLD_COUNT = 10;   // Max 10 identical events
  private static LOOPING_WINDOW_MS = 2000;       // inside 2 seconds

  // Clock drift configurable tolerance and warning throttling per connector
  public static CLOCK_DRIFT_TOLERANCE_MS = Number(process.env.TELEMETRY_CLOCK_DRIFT_TOLERANCE_MS) || 5 * 60 * 1000; // Default 5 mins
  public static CLOCK_DRIFT_THROTTLE_MS = 60 * 1000; // Throttle duplicate warnings to 1 per min per connector
  private static lastClockDriftLogged = new Map<string, number>();

  public static setClockDriftTolerance(ms: number): void {
    if (ms > 0) {
      this.CLOCK_DRIFT_TOLERANCE_MS = ms;
    }
  }

  /**
   * Evaluates an incoming event envelope against threat rules.
   */
  public static evaluate(
    envelope: TelemetryEnvelope, 
    validationResult: { isValid: boolean; errors: string[]; warnings: string[] }
  ): void {
    const connectorId = envelope.connector || "unknown";
    const now = Date.now();
    
    // Track last seen timestamp for staleness checks
    this.lastSeenTimestamps.set(connectorId, now);

    // 1. Clock Drift Check (Non-fatal, throttled per connector)
    if (envelope.timestamp) {
      const eventTime = new Date(envelope.timestamp).getTime();
      if (!isNaN(eventTime)) {
        const drift = Math.abs(eventTime - now);
        if (drift > this.CLOCK_DRIFT_TOLERANCE_MS) {
          const lastLogged = this.lastClockDriftLogged.get(connectorId) || 0;
          if (now - lastLogged > this.CLOCK_DRIFT_THROTTLE_MS) {
            this.lastClockDriftLogged.set(connectorId, now);
            this.raiseIncident({
              connectorId,
              category: "CLOCK_DRIFT",
              severity: "LOW", // Non-fatal classification
              message: `Non-fatal clock drift detected: timestamp "${envelope.timestamp}" drifts from server clock by ${Math.round(drift / 1000)}s.`,
            });
          }
        }
      }
    }

    // 2. Duplicate Check (based on validator report)
    const isDuplicate = validationResult.errors.some(e => e.includes("Duplicate telemetry event"));
    if (isDuplicate) {
      this.raiseIncident({
        connectorId,
        category: "DUPLICATE_EVENT",
        severity: "HIGH",
        message: `High risk duplicate event attempt: Event ID "${envelope.id}" was sent twice.`,
      });
    }

    // 3. Oversized Payload Check (based on validator report)
    const isOversized = validationResult.errors.some(e => e.includes("Oversized payload"));
    if (isOversized) {
      this.raiseIncident({
        connectorId,
        category: "OVERSIZED_PAYLOAD",
        severity: "HIGH",
        message: `Oversized payload transmission attempted by "${connectorId}". Refused ingestion.`,
      });
    }

    // 4. Schema Mismatch Check
    const isSchemaMismatch = validationResult.errors.some(e => e.includes("Schema mismatch") || e.includes("Required field"));
    if (isSchemaMismatch) {
      this.raiseIncident({
        connectorId,
        category: "SCHEMA_MISMATCH",
        severity: "MEDIUM",
        message: `Schema structural mismatch on payload from "${connectorId}". Validation errors: ${validationResult.errors.filter(e => !e.includes("Oversized") && !e.includes("Duplicate")).join("; ")}`,
      });
    }

    // 5. Connector Flooding Check (sliding window rate limit)
    let timestamps = this.connectorTimestamps.get(connectorId) || [];
    timestamps.push(now);
    // Purge elements outside sliding window
    timestamps = timestamps.filter(t => now - t <= this.FLOODING_WINDOW_MS);
    this.connectorTimestamps.set(connectorId, timestamps);

    if (timestamps.length > this.FLOODING_THRESHOLD_COUNT) {
      this.raiseIncident({
        connectorId,
        category: "CONNECTOR_FLOODING",
        severity: "HIGH",
        message: `Connector flooding: "${connectorId}" sent ${timestamps.length} telemetry messages in ${this.FLOODING_WINDOW_MS / 1000}s, exceeding maximum cap of ${this.FLOODING_THRESHOLD_COUNT}.`,
      });
    }

    // 6. Looping Dispatches Check (same payload content sent in very rapid succession)
    let payloadStr = "";
    try {
      payloadStr = JSON.stringify(envelope.payload || {});
    } catch {
      payloadStr = String(envelope.payload);
    }
    const payloadHash = this.computeFailsafeHash(payloadStr);

    let hashRecords = this.connectorPayloadHashes.get(connectorId) || [];
    hashRecords.push({ timestamp: now, hash: payloadHash });
    hashRecords = hashRecords.filter(r => now - r.timestamp <= this.LOOPING_WINDOW_MS);
    this.connectorPayloadHashes.set(connectorId, hashRecords);

    const identicalPayloadsCount = hashRecords.filter(r => r.hash === payloadHash).length;
    if (identicalPayloadsCount > this.LOOPING_THRESHOLD_COUNT) {
      this.raiseIncident({
        connectorId,
        category: "LOOPING_DISPATCH",
        severity: "CRITICAL",
        message: `Infinite loop dispatcher detected: "${connectorId}" emitted ${identicalPayloadsCount} identical event payloads inside ${this.LOOPING_WINDOW_MS / 1000}s, indicating potential background refresh looping.`,
      });
    }
  }

  /**
   * Run background staleness assessments across all tracked connectors.
   * Raises STALE_TELEMETRY incidents for connectors with no updates in > 1 hour.
   */
  public static performStalenessAudit(): void {
    const now = Date.now();
    const oneHourMs = 60 * 60 * 1000;

    for (const [connectorId, lastSeen] of this.lastSeenTimestamps.entries()) {
      const inactiveDuration = now - lastSeen;
      if (inactiveDuration > oneHourMs) {
        // Raise warning about connector staleness
        const hasActiveStaleIncident = this.incidents.some(
          i => i.connectorId === connectorId && i.category === "STALE_TELEMETRY" && (now - new Date(i.timestamp).getTime() < oneHourMs)
        );
        if (!hasActiveStaleIncident) {
          this.raiseIncident({
            connectorId,
            category: "STALE_TELEMETRY",
            severity: "MEDIUM",
            message: `Stale connector data feed: No telemetry updates received from "${connectorId}" in the last ${Math.round(inactiveDuration / 60000)} minutes.`,
          });
        }
      }
    }
  }

  /**
   * Registers a brand-new threat incident in the audit ledger.
   */
  private static raiseIncident(incident: Omit<TelemetryWatchdogIncident, "id" | "timestamp">): void {
    const newIncident: TelemetryWatchdogIncident = {
      id: `inc_${Math.floor(Math.random() * 1000000)}_${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...incident,
    };

    if (this.incidents.length >= this.MAX_INCIDENTS_LIMIT) {
      this.incidents.pop(); // Evict oldest
    }
    
    // Append to beginning of ledger so latest incidents are first
    this.incidents.unshift(newIncident);
  }

  /**
   * Retrieves all logged watchdog incidents.
   */
  public static getIncidents(): TelemetryWatchdogIncident[] {
    return [...this.incidents];
  }

  /**
   * Resets the active incident logs.
   */
  public static clearIncidents(): void {
    this.incidents = [];
    this.connectorTimestamps.clear();
    this.connectorPayloadHashes.clear();
    this.lastSeenTimestamps.clear();
    this.lastClockDriftLogged.clear();
  }

  /**
   * Local, robust string hashing utility.
   */
  private static computeFailsafeHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0; // Convert to 32bit integer
    }
    return String(hash);
  }
}
