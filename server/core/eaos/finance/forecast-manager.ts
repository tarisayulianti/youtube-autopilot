/**
 * @file forecast-manager.ts
 * @description Enterprise Financial Forecast Manager for EAOS v2.
 * Generates forward-looking predictive models: Revenue Forecast, Expense Forecast, Cash Flow Forecast, ARR/MRR Projections, Burn Rate, and Runway Months.
 *
 * @architecture Enterprise Financial ERP Layer
 * @cohesion High - Focused on predictive financial telemetry, cash runway projections, and growth extrapolation.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface FinancialForecast {
  id: string;
  horizonMonths: number;
  projectedRevenue: number;
  projectedExpenses: number;
  projectedNetCashFlow: number;
  monthlyBurnRate: number;
  runwayMonths: number;
  arrProjection: number;
  mrrProjection: number;
  generatedAt: Date;
}

export class ForecastManager {
  private static instance: ForecastManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private latestForecast: FinancialForecast;

  private constructor() {
    this.latestForecast = {
      id: 'fc-default',
      horizonMonths: 12,
      projectedRevenue: 2400000,
      projectedExpenses: 1400000,
      projectedNetCashFlow: 1000000,
      monthlyBurnRate: 115000,
      runwayMonths: 43.4,
      arrProjection: 2800000,
      mrrProjection: 233333,
      generatedAt: new Date()
    };
  }

  public static getInstance(): ForecastManager {
    if (!ForecastManager.instance) {
      ForecastManager.instance = new ForecastManager();
    }
    return ForecastManager.instance;
  }

  /**
   * Generates a forward financial forecast model.
   */
  public async generateForecast(currentCashBalance = 5000000, monthlyMRR = 125000, monthlyExpense = 115000, horizonMonths = 12): Promise<FinancialForecast> {
    const netMonthlyCashFlow = monthlyMRR - monthlyExpense;
    const projectedRevenue = monthlyMRR * horizonMonths * 1.2; // 20% growth factor
    const projectedExpenses = monthlyExpense * horizonMonths * 1.05; // 5% cost escalation
    const projectedNetCashFlow = projectedRevenue - projectedExpenses;
    const monthlyBurnRate = monthlyExpense > monthlyMRR ? monthlyExpense - monthlyMRR : 0;
    const runwayMonths = monthlyBurnRate > 0 ? Math.round((currentCashBalance / monthlyBurnRate) * 10) / 10 : 999;

    const forecast: FinancialForecast = {
      id: `fc-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      horizonMonths,
      projectedRevenue,
      projectedExpenses,
      projectedNetCashFlow,
      monthlyBurnRate,
      runwayMonths,
      arrProjection: monthlyMRR * 12 * 1.25,
      mrrProjection: monthlyMRR * 1.25,
      generatedAt: new Date()
    };

    this.latestForecast = forecast;

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.forecast.generated',
        source: 'forecast-manager',
        payload: { forecastId: forecast.id, horizonMonths, projectedRevenue, projectedNetCashFlow, runwayMonths }
      })
    );

    return forecast;
  }

  public getLatestForecast(): FinancialForecast {
    return { ...this.latestForecast };
  }
}
