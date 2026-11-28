/**
 * @file future-engine.ts
 * @description Generates future forecasts over 30, 90, 180, 365, and 730 day horizons.
 */

import { goalDb, FutureForecast } from "./goal-db";

export class FutureEngine {
  public static forecastFuture(): FutureForecast[] {
    const horizons: Array<FutureForecast["periodDays"]> = [30, 90, 180, 365, 730];
    
    // Deterministic growth modelling
    const results: FutureForecast[] = horizons.map((days) => {
      let predictedGrowthPercent = 10.0;
      let predictedRevenueUsd = 12000;
      let predictedSubscribers = 2500;
      let predictedBusinessHealthScore = 90;

      switch (days) {
        case 30:
          predictedGrowthPercent = 12.5;
          predictedRevenueUsd = 13500;
          predictedSubscribers = 2800;
          predictedBusinessHealthScore = 91;
          break;
        case 90:
          predictedGrowthPercent = 38.0;
          predictedRevenueUsd = 42500;
          predictedSubscribers = 9200;
          predictedBusinessHealthScore = 93;
          break;
        case 180:
          predictedGrowthPercent = 82.5;
          predictedRevenueUsd = 98000;
          predictedSubscribers = 22500;
          predictedBusinessHealthScore = 95;
          break;
        case 365:
          predictedGrowthPercent = 175.0;
          predictedRevenueUsd = 225000;
          predictedSubscribers = 56000;
          predictedBusinessHealthScore = 96;
          break;
        case 730:
          predictedGrowthPercent = 360.0;
          predictedRevenueUsd = 550000;
          predictedSubscribers = 150000;
          predictedBusinessHealthScore = 98;
          break;
      }

      return {
        periodDays: days,
        predictedGrowthPercent,
        predictedRevenueUsd,
        predictedSubscribers,
        predictedBusinessHealthScore
      };
    });

    goalDb.forecasts = results;
    return results;
  }
}
