/**
 * @file cloudflare-normalizer.ts
 * @description Ingestion normalizer converting raw Cloudflare payloads into clean standardized infrastructure metrics.
 */

import { CloudflareRawData, CloudflareNormalizedData } from "./cloudflare-types";

export class CloudflareNormalizer {
  public static normalize(raw: CloudflareRawData): CloudflareNormalizedData {
    return {
      requestsCount: Number(raw.requestsCount || 0),
      cachedPercent: Number(raw.cachedPercent || 0),
      bandwidthBytes: Number(raw.bandwidthBytes || 0),
      threatsBlocked: Number(raw.threatsBlocked || 0),
      timestamp: raw.timestamp || new Date().toISOString(),
    };
  }

  public static validate(data: CloudflareNormalizedData): boolean {
    if (isNaN(data.requestsCount) || data.requestsCount < 0) return false;
    if (isNaN(data.cachedPercent) || data.cachedPercent < 0 || data.cachedPercent > 100) return false;
    if (isNaN(data.bandwidthBytes) || data.bandwidthBytes < 0) return false;
    if (isNaN(data.threatsBlocked) || data.threatsBlocked < 0) return false;
    return true;
  }
}
