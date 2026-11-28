/**
 * @file supabase-normalizer.ts
 * @description Ingestion normalizer converting raw Supabase payloads into clean standardized infrastructure metrics.
 */

import { SupabaseRawData, SupabaseNormalizedData } from "./supabase-types";

export class SupabaseNormalizer {
  public static normalize(raw: SupabaseRawData): SupabaseNormalizedData {
    return {
      databaseSize: Number(raw.databaseSize || 0),
      rowsCount: Number(raw.rowsCount || 0),
      activeConnections: Number(raw.activeConnections || 0),
      apiLatencyMs: Number(raw.apiLatencyMs || 0),
      timestamp: raw.timestamp || new Date().toISOString(),
    };
  }

  public static validate(data: SupabaseNormalizedData): boolean {
    if (isNaN(data.databaseSize) || data.databaseSize < 0) return false;
    if (isNaN(data.rowsCount) || data.rowsCount < 0) return false;
    if (isNaN(data.activeConnections) || data.activeConnections < 0) return false;
    if (isNaN(data.apiLatencyMs) || data.apiLatencyMs < 0) return false;
    return true;
  }
}
