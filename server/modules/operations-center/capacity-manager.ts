/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Compute & Memory Infrastructure Capacity Forecasting Manager
 */

import { operationsDb, CapacityMetric } from './operations-db';

export class CapacityManager {
  public getCapacityState(): CapacityMetric[] {
    return operationsDb.getCapacityMetrics();
  }

  public simulateUsageGrowth(): void {
    const metrics = operationsDb.getCapacityMetrics();
    metrics.forEach(m => {
      // Simulate minor daily growth increment
      const increment = parseFloat((Math.random() * 0.15).toFixed(2));
      m.currentUsage = parseFloat(Math.min(m.capacityLimit, m.currentUsage + increment).toFixed(2));
      // Readjust forecasted days slightly based on dynamic usage
      const drift = Math.floor((Math.random() - 0.5) * 3);
      m.forecastedExhaustionDays = Math.max(1, m.forecastedExhaustionDays + drift);
    });
  }
}

export const capacityManager = new CapacityManager();
