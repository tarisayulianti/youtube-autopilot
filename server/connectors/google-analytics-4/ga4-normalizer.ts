/**
 * @file ga4-normalizer.ts
 * @description Ingestion normalizer converting raw GA4 payloads into clean standardized business metrics.
 */

import { GA4RawData, GA4NormalizedData } from "./ga4-types";

export class GA4Normalizer {
  public static normalize(raw: GA4RawData): GA4NormalizedData {
    return {
      activeUsers: Number(raw.activeUsers || 0),
      bounceRate: Number(raw.bounceRate || 0),
      sessions: Number(raw.sessions || 0),
      pageViews: Number(raw.pageViews || 0),
      conversions: Number(raw.conversions || 0),
      timestamp: raw.timestamp || new Date().toISOString(),
    };
  }

  public static validate(data: GA4NormalizedData): boolean {
    if (isNaN(data.activeUsers) || data.activeUsers < 0) return false;
    if (isNaN(data.bounceRate) || data.bounceRate < 0 || data.bounceRate > 100) return false;
    if (isNaN(data.sessions) || data.sessions < 0) return false;
    if (isNaN(data.pageViews) || data.pageViews < 0) return false;
    if (isNaN(data.conversions) || data.conversions < 0) return false;
    return true;
  }
}
