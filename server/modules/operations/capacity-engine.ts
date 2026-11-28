/**
 * @file capacity-engine.ts
 * @description Capacity Planning & Forecasting Engine projecting storage, RAM, disk, token, & bandwidth growth over 30/90/180/365 days.
 */

import { operationsDb, CapacityForecast } from "./operations-db";

class CapacityEngine {
  private static instance: CapacityEngine;

  private constructor() {}

  public static getInstance(): CapacityEngine {
    if (!CapacityEngine.instance) {
      CapacityEngine.instance = new CapacityEngine();
    }
    return CapacityEngine.instance;
  }

  public getCapacityForecasts(): CapacityForecast[] {
    // HONESTY (Worker 7): seluruh angka forecast (30/90/180/365d),
    // currentUsage, dan exhaustionRisk dulu hardcode tanpa deret waktu
    // pemakaian nyata — tidak ada model forecast yang terukur. Semua
    // null; label risiko di dashboard menampilkan "Belum terukur".
    return [
      { metric: "DISK", unit: "GB", currentUsage: null, forecast30d: null, forecast90d: null, forecast180d: null, forecast365d: null, exhaustionRisk: null },
      { metric: "RAM", unit: "MB", currentUsage: null, forecast30d: null, forecast90d: null, forecast180d: null, forecast365d: null, exhaustionRisk: null },
      { metric: "STORAGE", unit: "GB", currentUsage: null, forecast30d: null, forecast90d: null, forecast180d: null, forecast365d: null, exhaustionRisk: null },
      { metric: "DB_SIZE", unit: "MB", currentUsage: null, forecast30d: null, forecast90d: null, forecast180d: null, forecast365d: null, exhaustionRisk: null },
      { metric: "LOG_SIZE", unit: "MB", currentUsage: null, forecast30d: null, forecast90d: null, forecast180d: null, forecast365d: null, exhaustionRisk: null },
      { metric: "BANDWIDTH", unit: "GB/Month", currentUsage: null, forecast30d: null, forecast90d: null, forecast180d: null, forecast365d: null, exhaustionRisk: null },
      { metric: "AI_TOKENS", unit: "Tokens/Day", currentUsage: null, forecast30d: null, forecast90d: null, forecast180d: null, forecast365d: null, exhaustionRisk: null }
    ];
  }
}

export const capacityEngine = CapacityEngine.getInstance();
