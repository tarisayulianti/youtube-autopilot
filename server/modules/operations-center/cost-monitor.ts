/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Cloud Run & API Quota Financial Cost Monitor
 */

export interface CostResource {
  name: string;
  monthlySpendUsd: number;
  budgetLimitUsd: number;
  efficiencyScore: number; // 0-100
}

export class CostMonitor {
  private resources: CostResource[] = [
    { name: 'Cloud Run Compute Fleet', monthlySpendUsd: 4120, budgetLimitUsd: 6000, efficiencyScore: 88 },
    { name: 'Gemini Model Usage Token Cost', monthlySpendUsd: 2850, budgetLimitUsd: 4500, efficiencyScore: 92 },
    { name: 'Multi-Region Firestore Database IO', monthlySpendUsd: 1240, budgetLimitUsd: 2000, efficiencyScore: 81 },
    { name: 'Network Ingress & CDN Caching', monthlySpendUsd: 650, budgetLimitUsd: 1000, efficiencyScore: 95 }
  ];

  public getCostBreakdown(): { items: CostResource[]; totalSpendUsd: number; totalBudgetUsd: number } {
    const totalSpendUsd = this.resources.reduce((acc, curr) => acc + curr.monthlySpendUsd, 0);
    const totalBudgetUsd = this.resources.reduce((acc, curr) => acc + curr.budgetLimitUsd, 0);
    return {
      items: this.resources,
      totalSpendUsd,
      totalBudgetUsd
    };
  }
}

export const costMonitor = new CostMonitor();
