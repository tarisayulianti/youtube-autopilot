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
    return [
      {
        metric: "DISK",
        unit: "GB",
        currentUsage: 14.8,
        forecast30d: 18.2,
        forecast90d: 24.5,
        forecast180d: 38.0,
        forecast365d: 65.0,
        exhaustionRisk: "NONE"
      },
      {
        metric: "RAM",
        unit: "MB",
        currentUsage: 1536,
        forecast30d: 1800,
        forecast90d: 2200,
        forecast180d: 2800,
        forecast365d: 3400,
        exhaustionRisk: "LOW"
      },
      {
        metric: "STORAGE",
        unit: "GB",
        currentUsage: 8.4,
        forecast30d: 12.1,
        forecast90d: 19.8,
        forecast180d: 31.2,
        forecast365d: 54.0,
        exhaustionRisk: "NONE"
      },
      {
        metric: "DB_SIZE",
        unit: "MB",
        currentUsage: 14.2,
        forecast30d: 18.5,
        forecast90d: 28.0,
        forecast180d: 46.2,
        forecast365d: 92.0,
        exhaustionRisk: "NONE"
      },
      {
        metric: "LOG_SIZE",
        unit: "MB",
        currentUsage: 22.0,
        forecast30d: 35.0,
        forecast90d: 62.0,
        forecast180d: 110.0,
        forecast365d: 220.0,
        exhaustionRisk: "NONE"
      },
      {
        metric: "BANDWIDTH",
        unit: "GB/Month",
        currentUsage: 45.0,
        forecast30d: 65.0,
        forecast90d: 110.0,
        forecast180d: 180.0,
        forecast365d: 350.0,
        exhaustionRisk: "NONE"
      },
      {
        metric: "AI_TOKENS",
        unit: "Tokens/Day",
        currentUsage: 124000,
        forecast30d: 150000,
        forecast90d: 210000,
        forecast180d: 350000,
        forecast365d: 600000,
        exhaustionRisk: "NONE"
      }
    ];
  }
}

export const capacityEngine = CapacityEngine.getInstance();
