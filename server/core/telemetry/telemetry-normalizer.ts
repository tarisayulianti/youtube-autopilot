/**
 * @file telemetry-normalizer.ts
 * @description Translates connector-specific telemetry payload values into canonical Enterprise Entities.
 */

import { TelemetryEnvelope } from "../../connectors/core/telemetry-envelope";
import { 
  StandardNormalizedEntity, 
  EntityType, 
  EntityMapper 
} from "../../connectors/normalization/entity-mapper";

export class TelemetryNormalizer {
  /**
   * Normalizes an incoming telemetry envelope into a standard enterprise normalized entity.
   */
  public static normalize(envelope: TelemetryEnvelope, qualityScore = 1.0): StandardNormalizedEntity {
    if (!envelope || !envelope.payload) {
      throw new Error("Cannot normalize: envelope or envelope payload is empty.");
    }

    const payload = envelope.payload;
    const connector = String(envelope.connector).toLowerCase();

    // Determine target EntityType based on connector name or preset attributes
    let targetType: EntityType = EntityType.INFRASTRUCTURE_OPS; // Default fallback

    if (connector.includes("youtube") || connector.includes("video")) {
      targetType = EntityType.VIDEO_PERFORMANCE;
    } else if (connector.includes("stripe") || connector.includes("financial") || connector.includes("shopify")) {
      targetType = EntityType.FINANCIAL_METRICS;
    } else if (connector.includes("github") || connector.includes("development") || connector.includes("devops")) {
      targetType = EntityType.DEVELOPMENT_OPS;
    } else if (connector.includes("google_analytics") || connector.includes("ga4") || connector.includes("marketing")) {
      targetType = EntityType.MARKETING_ANALYTICS;
    } else if (connector.includes("cloudflare") || connector.includes("infrastructure")) {
      targetType = EntityType.INFRASTRUCTURE_OPS;
    } else if (connector.includes("google-identity") || connector.includes("google")) {
      targetType = EntityType.GOOGLE_WORKSPACE;
    }

    // Map raw/semi-raw payload using the central EntityMapper rules
    try {
      const normalizedEntity = EntityMapper.map(targetType, payload, qualityScore);
      // Preserve tracking and correlation tags
      normalizedEntity.timestamp = envelope.timestamp || normalizedEntity.timestamp;
      
      // Ensure entityId incorporates the connector source for traceability
      normalizedEntity.entityId = `ent_${envelope.connector}_${envelope.id}`;
      
      return normalizedEntity;
    } catch (err: any) {
      // Fallback: Custom manual mapping if central registry is missing direct rules
      return {
        entityId: `ent_${envelope.connector}_${envelope.id}`,
        type: targetType,
        timestamp: envelope.timestamp || new Date().toISOString(),
        qualityScore,
        payload: {
          ...payload,
          timestamp: envelope.timestamp || new Date().toISOString(),
        },
      };
    }
  }
}
