/**
 * @file telemetry-validator.ts
 * @description Validates incoming telemetry envelopes for security, structure, size, and data safety.
 */

import { TelemetryEnvelope } from "../../connectors/core/telemetry-envelope";

export interface TelemetryValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class TelemetryValidator {
  private static processedIds = new Set<string>();
  private static MAX_PROCESSED_IDS_CACHE = 10000;
  private static MAX_PAYLOAD_SIZE_BYTES = 500 * 1024; // 500 KB limit
  private static MAX_CLOCK_DRIFT_FUTURE_MS = Number(process.env.TELEMETRY_CLOCK_DRIFT_TOLERANCE_MS) || 5 * 60 * 1000; // Default 5 minutes
  private static EXPIRY_THRESHOLD_MS = 24 * 60 * 60 * 1000; // 24 hours expiry threshold

  public static setClockDriftTolerance(ms: number): void {
    if (ms > 0) {
      this.MAX_CLOCK_DRIFT_FUTURE_MS = ms;
    }
  }

  /**
   * Main validation entry point for telemetry envelopes.
   */
  public static validate(envelope: TelemetryEnvelope): TelemetryValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!envelope) {
      return { isValid: false, errors: ["Envelope is null or undefined."], warnings };
    }

    // 1. Basic Envelope Fields Validation
    if (!envelope.id || typeof envelope.id !== "string") {
      errors.push("Missing or invalid 'id' property. Must be a non-empty UUID string.");
    }

    if (!envelope.connector || typeof envelope.connector !== "string" || envelope.connector.trim() === "") {
      errors.push("Missing or invalid 'connector' property. Must be a non-empty string.");
    }

    if (!envelope.version || typeof envelope.version !== "string" || envelope.version.trim() === "") {
      errors.push("Missing or invalid 'version' property. Must be a non-empty string.");
    }

    if (!envelope.source || typeof envelope.source !== "string" || envelope.source.trim() === "") {
      errors.push("Missing or invalid 'source' property. Must be a non-empty string.");
    }

    // 2. Timestamp Validation & Clock Drift / Expiry
    if (!envelope.timestamp) {
      errors.push("Missing 'timestamp' property.");
    } else {
      const parsedTime = Date.now();
      const eventTime = new Date(envelope.timestamp).getTime();

      if (isNaN(eventTime)) {
        errors.push(`Invalid timestamp format: "${envelope.timestamp}". Must be ISO-8601.`);
      } else {
        const drift = eventTime - parsedTime;
        const age = parsedTime - eventTime;

        // Future clock drift detection (Non-fatal classification)
        if (drift > this.MAX_CLOCK_DRIFT_FUTURE_MS) {
          warnings.push(`Clock drift warning: Event timestamp is in the future (${drift}ms drift).`);
        }

        // Expired message check (older than 24h)
        if (age > this.EXPIRY_THRESHOLD_MS) {
          errors.push(`Expired telemetry: Event timestamp (${envelope.timestamp}) exceeds maximum age of 24 hours.`);
        }
      }
    }

    // 3. Duplicate Message ID check
    if (envelope.id) {
      if (this.processedIds.has(envelope.id)) {
        errors.push(`Duplicate telemetry event: Message ID "${envelope.id}" has already been processed.`);
      }
    }

    // 4. Payload Size Limit check
    try {
      const rawPayloadString = JSON.stringify(envelope.payload || {});
      const sizeBytes = Buffer.byteLength(rawPayloadString, "utf8");
      if (sizeBytes > this.MAX_PAYLOAD_SIZE_BYTES) {
        errors.push(`Oversized payload: Payload size is ${sizeBytes} bytes, exceeding maximum limit of ${this.MAX_PAYLOAD_SIZE_BYTES} bytes.`);
      }
    } catch (e: any) {
      errors.push(`Failed to calculate payload size: ${e.message}`);
    }

    // 5. Deep Numerical Safety, Null Safety, NaN, Infinity checking
    if (envelope.payload) {
      const safetyIssues = this.deepSafetyCheck(envelope.payload);
      errors.push(...safetyIssues.errors);
      warnings.push(...safetyIssues.warnings);
    } else {
      errors.push("Payload is null, undefined, or empty.");
    }

    // 6. Required Field Validation based on standard telemetry schemas
    if (envelope.payload && typeof envelope.payload === "object") {
      const requiredFieldsCheck = this.validateRequiredFields(envelope);
      errors.push(...requiredFieldsCheck.errors);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Deeply scans an object to flag NaN, Infinity, -Infinity, and unexpected null/undefined values.
   */
  private static deepSafetyCheck(obj: any, path = "payload"): { errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (obj === null || obj === undefined) {
      // Optional or nullable fields (e.g. payload.profile.hd, payload.sheets.lastModifiedTimestamp) are valid
      return { errors, warnings };
    }

    if (typeof obj === "number") {
      if (isNaN(obj)) {
        errors.push(`Numerical safety violation: Property "${path}" is NaN.`);
      } else if (!isFinite(obj)) {
        errors.push(`Numerical safety violation: Property "${path}" is Infinity or -Infinity.`);
      }
    } else if (typeof obj === "object") {
      for (const key of Object.keys(obj)) {
        const subPath = `${path}.${key}`;
        const result = this.deepSafetyCheck(obj[key], subPath);
        errors.push(...result.errors);
        warnings.push(...result.warnings);
      }
    }

    return { errors, warnings };
  }

  /**
   * Tracks processed event IDs in a bounded in-memory cache.
   */
  public static trackMessageId(id: string): void {
    if (!id) return;
    if (this.processedIds.size >= this.MAX_PROCESSED_IDS_CACHE) {
      // Evict first element
      const first = this.processedIds.values().next().value;
      if (first !== undefined) {
        this.processedIds.delete(first);
      }
    }
    this.processedIds.add(id);
  }

  /**
   * Validates required payload fields depending on the metadata schema details.
   */
  private static validateRequiredFields(envelope: TelemetryEnvelope): { errors: string[] } {
    const errors: string[] = [];
    const payload = envelope.payload;

    // Check connector type for specific required structures
    const connector = String(envelope.connector).toLowerCase();

    if (connector.includes("youtube") || connector.includes("video")) {
      const expected = ["views", "watchTimeHours", "subscribersGained"];
      for (const field of expected) {
        if (payload[field] === undefined) {
          errors.push(`Schema mismatch: Missing required YouTube field "${field}" in payload.`);
        }
      }
    } else if (connector.includes("stripe") || connector.includes("financial") || connector.includes("shopify")) {
      const expected = ["monthlyRecurringRevenueUsd", "grossVolumeUsd", "churnRatePercent"];
      for (const field of expected) {
        if (payload[field] === undefined) {
          errors.push(`Schema mismatch: Missing required Financial field "${field}" in payload.`);
        }
      }
    } else if (connector.includes("github") || connector.includes("development") || connector.includes("devops")) {
      const expected = ["commitsCount", "openIssuesCount", "activePullRequestsCount"];
      for (const field of expected) {
        if (payload[field] === undefined) {
          errors.push(`Schema mismatch: Missing required DevOps field "${field}" in payload.`);
        }
      }
    } else if (connector.includes("cloudflare") || connector.includes("infrastructure")) {
      const expected = ["totalRequests", "averageResponseTimeMs", "threatsBlockedCount"];
      for (const field of expected) {
        if (payload[field] === undefined) {
          errors.push(`Schema mismatch: Missing required Infrastructure field "${field}" in payload.`);
        }
      }
    } else if (connector.includes("google_analytics") || connector.includes("ga4") || connector.includes("marketing")) {
      const expected = ["sessions", "bounceRate", "conversionRate"];
      for (const field of expected) {
        if (payload[field] === undefined) {
          errors.push(`Schema mismatch: Missing required Marketing field "${field}" in payload.`);
        }
      }
    } else if (connector.includes("google") || connector.includes("workspace") || connector.includes("identity")) {
      // Required top-level sectors for Google Workspace telemetry
      // Note: profile.hd, sheets.lastModifiedTimestamp, avatar, workingHours are optional and must not be required.
      const expected = ["profile", "drive", "calendar", "gmail", "sheets"];
      for (const field of expected) {
        if (payload[field] === undefined) {
          errors.push(`Schema mismatch: Missing required Google Workspace field "${field}" in payload.`);
        }
      }
      if (payload.profile && !payload.profile.email) {
        errors.push(`Schema mismatch: Google profile missing required field "email".`);
      }
    }

    return { errors };
  }

  /**
   * Resets the message track cache (useful for testing).
   */
  public static clearCache(): void {
    this.processedIds.clear();
  }
}
