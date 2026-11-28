/**
 * @file gsc-normalizer.ts
 * @description Ingestion normalizer converting raw GSC payloads into clean standardized business metrics.
 */

import { GSCRawData, GSCNormalizedData } from "./gsc-types";

export class GSCNormalizer {
  public static normalize(raw: GSCRawData): GSCNormalizedData {
    return {
      clicks: Number(raw.clicks || 0),
      impressions: Number(raw.impressions || 0),
      averagePosition: Number(raw.averagePosition || 0),
      ctr: Number(raw.ctr || 0),
      timestamp: raw.timestamp || new Date().toISOString(),
    };
  }

  public static validate(data: GSCNormalizedData): boolean {
    if (isNaN(data.clicks) || data.clicks < 0) return false;
    if (isNaN(data.impressions) || data.impressions < 0) return false;
    if (isNaN(data.averagePosition) || data.averagePosition < 0) return false;
    if (isNaN(data.ctr) || data.ctr < 0 || data.ctr > 100) return false;
    return true;
  }
}
