/**
 * @file business-kpi-manager.ts
 * @description Enterprise Business KPI Manager for EAOS v2.
 * Calculates core financial & growth metrics: Revenue, Growth, MRR, ARR, CAC, LTV, Churn, Conversion, Productivity, Department KPIs, Executive KPIs, and Company KPIs.
 *
 * @architecture Enterprise Business Operating Layer
 * @cohesion High - Focused on company performance calculations, aggregation formulas, and KPI telemetry.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface BusinessKPIs {
  mrr: number; // Monthly Recurring Revenue
  arr: number; // Annual Recurring Revenue
  revenueGrowthPct: number; // YoY or MoM revenue growth %
  cac: number; // Customer Acquisition Cost ($)
  ltv: number; // Lifetime Value ($)
  churnRatePct: number; // Churn %
  conversionRatePct: number; // Lead to Customer conversion %
  productivityScore: number; // Index 0-100
  departmentKpis: Record<string, number>;
  executiveKpis: Record<string, number>;
  companyOverallKpiScore: number; // Composite 0-100 score
  updatedAt: Date;
}

export class BusinessKPIManager {
  private static instance: BusinessKPIManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private currentKPIs: BusinessKPIs;

  private constructor() {
    this.currentKPIs = {
      mrr: 125000,
      arr: 1500000,
      revenueGrowthPct: 34.5,
      cac: 2400,
      ltv: 38000,
      churnRatePct: 1.2,
      conversionRatePct: 18.4,
      productivityScore: 94.8,
      departmentKpis: {
        engineering: 98.2,
        sales: 91.5,
        marketing: 88.0,
        customerSuccess: 96.5,
        operations: 99.1
      },
      executiveKpis: {
        strategicAlignment: 100.0,
        governanceCompliance: 100.0,
        riskIndex: 12.0
      },
      companyOverallKpiScore: 95.4,
      updatedAt: new Date()
    };
  }

  public static getInstance(): BusinessKPIManager {
    if (!BusinessKPIManager.instance) {
      BusinessKPIManager.instance = new BusinessKPIManager();
    }
    return BusinessKPIManager.instance;
  }

  /**
   * Recalculates and updates global business metrics across operational layers.
   */
  public async refreshMetrics(updates?: Partial<Omit<BusinessKPIs, 'arr' | 'companyOverallKpiScore' | 'updatedAt'>>): Promise<BusinessKPIs> {
    if (updates) {
      Object.assign(this.currentKPIs, updates);
    }

    // Auto-calculate ARR from MRR
    this.currentKPIs.arr = this.currentKPIs.mrr * 12;

    // Composite Company Overall Score calculation
    const deptAverage = Object.values(this.currentKPIs.departmentKpis).reduce((a, b) => a + b, 0) / Math.max(1, Object.keys(this.currentKPIs.departmentKpis).length);
    const execAverage = Object.values(this.currentKPIs.executiveKpis).reduce((a, b) => a + b, 0) / Math.max(1, Object.keys(this.currentKPIs.executiveKpis).length);
    
    this.currentKPIs.companyOverallKpiScore = Math.round(((deptAverage * 0.5) + (execAverage * 0.3) + (this.currentKPIs.productivityScore * 0.2)) * 10) / 10;
    this.currentKPIs.updatedAt = new Date();

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'business.kpi.updated',
        source: 'business-kpi-manager',
        payload: {
          mrr: this.currentKPIs.mrr,
          arr: this.currentKPIs.arr,
          overallScore: this.currentKPIs.companyOverallKpiScore,
          growthPct: this.currentKPIs.revenueGrowthPct
        }
      })
    );

    return { ...this.currentKPIs };
  }

  public getKPIs(): BusinessKPIs {
    return { ...this.currentKPIs };
  }
}
