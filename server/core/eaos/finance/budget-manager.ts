/**
 * @file budget-manager.ts
 * @description Enterprise Budget Manager for EAOS v2.
 * Administers corporate, departmental, and project budgets, budget allocations, utilization tracking, and remaining variances.
 *
 * @architecture Enterprise Financial ERP Layer
 * @cohesion High - Focused on fiscal budget ceilings, spending allocations, utilization percentages, and threshold alerts.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type BudgetScope = 'CORPORATE' | 'DEPARTMENT' | 'PROJECT';

export interface BudgetAllocation {
  id: string;
  name: string;
  scope: BudgetScope;
  targetId: string; // Department name or Project ID
  fiscalYear: number;
  allocatedAmount: number;
  spentAmount: number;
  remainingAmount: number;
  utilizationPct: number;
}

export class BudgetManager {
  private static instance: BudgetManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private budgets: Map<string, BudgetAllocation> = new Map();

  private constructor() {
    this.seedDefaultBudgets();
  }

  public static getInstance(): BudgetManager {
    if (!BudgetManager.instance) {
      BudgetManager.instance = new BudgetManager();
    }
    return BudgetManager.instance;
  }

  private seedDefaultBudgets(): void {
    this.setBudgetAllocation('Corporate Global FY2026', 'CORPORATE', 'global', 2026, 5000000, 1200000);
    this.setBudgetAllocation('Engineering FY2026', 'DEPARTMENT', 'engineering', 2026, 2000000, 480000);
    this.setBudgetAllocation('Marketing FY2026', 'DEPARTMENT', 'marketing', 2026, 800000, 190000);
  }

  /**
   * Sets or updates a budget allocation.
   */
  public async setBudgetAllocation(
    name: string,
    scope: BudgetScope,
    targetId: string,
    fiscalYear: number,
    allocatedAmount: number,
    spentAmount = 0
  ): Promise<BudgetAllocation> {
    const remainingAmount = allocatedAmount - spentAmount;
    const utilizationPct = allocatedAmount > 0 ? Math.round((spentAmount / allocatedAmount) * 1000) / 10 : 0;

    const budget: BudgetAllocation = {
      id: `bgt-${scope.toLowerCase()}-${targetId}-${fiscalYear}`,
      name,
      scope,
      targetId,
      fiscalYear,
      allocatedAmount,
      spentAmount,
      remainingAmount,
      utilizationPct
    };

    this.budgets.set(budget.id, budget);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.budget.updated',
        source: 'budget-manager',
        payload: { budgetId: budget.id, name, allocatedAmount, spentAmount, utilizationPct }
      })
    );

    return budget;
  }

  /**
   * Records expenditure against a budget allocation.
   */
  public async recordExpenditure(budgetId: string, amount: number): Promise<BudgetAllocation | null> {
    const budget = this.budgets.get(budgetId);
    if (!budget) return null;

    budget.spentAmount += amount;
    budget.remainingAmount = budget.allocatedAmount - budget.spentAmount;
    budget.utilizationPct = budget.allocatedAmount > 0 ? Math.round((budget.spentAmount / budget.allocatedAmount) * 1000) / 10 : 0;
    this.budgets.set(budgetId, budget);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.budget.updated',
        source: 'budget-manager',
        payload: { budgetId: budget.id, spentAmount: budget.spentAmount, remainingAmount: budget.remainingAmount }
      })
    );

    return budget;
  }

  public getBudget(id: string): BudgetAllocation | null {
    return this.budgets.get(id) || null;
  }

  public listBudgets(): BudgetAllocation[] {
    return Array.from(this.budgets.values());
  }
}
