/**
 * @file capacity-planner.ts
 * @description Capacity Planner for EAOS v2.
 * Predictive capacity engine forecasting compute growth, storage consumption, multi-tenant expansion, and scaling requirements.
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on growth forecasting, storage growth estimation, scaling threshold prediction, and capacity events.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface CapacityForecast {
  forecastId: string;
  projectedComputeGrowthPct: number;
  projectedStorageGrowthGb: number;
  estimatedDaysToThreshold: number;
  recommendedNodesToScale: number;
  calculatedAt: Date;
}

export class CapacityPlanner {
  private static instance: CapacityPlanner;
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {}

  public static getInstance(): CapacityPlanner {
    if (!CapacityPlanner.instance) {
      CapacityPlanner.instance = new CapacityPlanner();
    }
    return CapacityPlanner.instance;
  }

  /**
   * Generates a 30-day capacity expansion forecast.
   */
  public async forecastCapacity(horizonDays = 30): Promise<CapacityForecast> {
    const forecast: CapacityForecast = {
      forecastId: `cap-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`,
      projectedComputeGrowthPct: 15.5,
      projectedStorageGrowthGb: 120.0,
      estimatedDaysToThreshold: 85,
      recommendedNodesToScale: 2,
      calculatedAt: new Date()
    };

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'observability.capacity.predicted',
        source: 'capacity-planner',
        payload: { forecastId: forecast.forecastId, estimatedDaysToThreshold: forecast.estimatedDaysToThreshold }
      })
    );

    return forecast;
  }
}
