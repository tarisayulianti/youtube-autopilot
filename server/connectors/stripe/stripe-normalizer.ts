/**
 * @file stripe-normalizer.ts
 * @description Ingestion normalizer converting raw Stripe payloads into clean standardized financial metrics.
 */

import { StripeRawData, StripeNormalizedData } from "./stripe-types";

export class StripeNormalizer {
  public static normalize(raw: StripeRawData): StripeNormalizedData {
    return {
      mrr: Number(raw.mrr || 0),
      grossVolume: Number(raw.grossVolume || 0),
      activeSubscriptions: Number(raw.activeSubscriptions || 0),
      churnRate: Number(raw.churnRate || 0),
      timestamp: raw.timestamp || new Date().toISOString(),
    };
  }

  public static validate(data: StripeNormalizedData): boolean {
    if (isNaN(data.mrr) || data.mrr < 0) return false;
    if (isNaN(data.grossVolume) || data.grossVolume < 0) return false;
    if (isNaN(data.activeSubscriptions) || data.activeSubscriptions < 0) return false;
    if (isNaN(data.churnRate) || data.churnRate < 0 || data.churnRate > 100) return false;
    return true;
  }
}
