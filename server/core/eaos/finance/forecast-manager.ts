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
  // null = runway tidak terdefinisi: tidak ada burn (pengeluaran <=
  // pemasukan), jadi tidak ada "bulan sampai kas habis" yang bisa dihitung.
  // DULU: 999 bulan karangan bila burn 0.
  runwayMonths: number | null;
  arrProjection: number;
  mrrProjection: number;
  generatedAt: Date;
}

export class ForecastManager {
  private static instance: ForecastManager;
  private eventDispatcher = EventDispatcher.getInstance();
  // K4 — DULU: forecast default karangan (projectedRevenue 2.400.000,
  // projectedExpenses 1.400.000, runway 43,4 bulan, ARR 2.800.000)
  // langsung tersedia begitu singleton dibuat. Sekarang: null sampai
  // generateForecast() dipanggil dengan angka nyata.
  private latestForecast: FinancialForecast | null = null;

  private constructor() {}

  public static getInstance(): ForecastManager {
    if (!ForecastManager.instance) {
      ForecastManager.instance = new ForecastManager();
    }
    return ForecastManager.instance;
  }

  /**
   * Generates a forward financial forecast model.
   * K4 — DULU: parameter default karangan (kas 5.000.000, MRR 125.000,
   * expense 115.000/bulan) sehingga forecast bisa dibuat tanpa data nyata.
   * Sekarang semua input wajib diisi pemanggil dari data nyata.
   */
  public async generateForecast(currentCashBalance: number, monthlyMRR: number, monthlyExpense: number, horizonMonths = 12): Promise<FinancialForecast> {
    const netMonthlyCashFlow = monthlyMRR - monthlyExpense;
    const projectedRevenue = monthlyMRR * horizonMonths * 1.2; // 20% growth factor
    const projectedExpenses = monthlyExpense * horizonMonths * 1.05; // 5% cost escalation
    const projectedNetCashFlow = projectedRevenue - projectedExpenses;
    const monthlyBurnRate = monthlyExpense > monthlyMRR ? monthlyExpense - monthlyMRR : 0;
    // HONESTY: bila tidak ada burn (burn 0), runway TIDAK terdefinisi —
    // bukan 999 bulan. null = tidak ada data burn / tidak ada tanggal
    // kehabisan kas yang bisa dihitung dari angka ini.
    const runwayMonths: number | null = monthlyBurnRate > 0 ? Math.round((currentCashBalance / monthlyBurnRate) * 10) / 10 : null;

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

  public getLatestForecast(): FinancialForecast | null {
    return this.latestForecast ? { ...this.latestForecast } : null;
  }
}
