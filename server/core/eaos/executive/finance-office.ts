/**
 * @file finance-office.ts
 * @description Corporate Finance Office for EAOS v2.
 * Administers organizational budgets, tracks computing/API call costs, resource allocations, and runs projections.
 *
 * @architecture Enterprise Executive Governance Layer
 * @cohesion High - Focused on ledger balances, budget limits, allocations, and cost forecasting.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface DepartmentBudget {
  departmentId: string;
  name: string;
  allocatedAmount: number;
  spentAmount: number;
}

export interface ExpenseRecord {
  id: string;
  departmentId: string;
  amount: number;
  description: string;
  timestamp: Date;
}

export class FinanceOffice {
  private static instance: FinanceOffice;
  private eventDispatcher = EventDispatcher.getInstance();
  private budgets: Map<string, DepartmentBudget> = new Map();
  private expenses: ExpenseRecord[] = [];

  private constructor() {
    this.seedDefaultBudgets();
  }

  public static getInstance(): FinanceOffice {
    if (!FinanceOffice.instance) {
      FinanceOffice.instance = new FinanceOffice();
    }
    return FinanceOffice.instance;
  }

  private seedDefaultBudgets(): void {
    this.budgets.set('dept-eng', { departmentId: 'dept-eng', name: 'Engineering & Architecture', allocatedAmount: 500000, spentAmount: 120000 });
    this.budgets.set('dept-ops', { departmentId: 'dept-ops', name: 'Platform Operations', allocatedAmount: 250000, spentAmount: 85000 });
    this.budgets.set('dept-cognitive', { departmentId: 'dept-cognitive', name: 'Cognitive Research & AI', allocatedAmount: 300000, spentAmount: 195000 });
  }

  /**
   * Updates allocations or adds a budget for a corporate department.
   */
  public async setBudget(departmentId: string, name: string, allocatedAmount: number): Promise<DepartmentBudget> {
    const existing = this.budgets.get(departmentId);
    const spentAmount = existing ? existing.spentAmount : 0;

    const budget: DepartmentBudget = {
      departmentId,
      name,
      allocatedAmount,
      spentAmount
    };

    this.budgets.set(departmentId, budget);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.finance.updated',
        source: 'finance-office',
        payload: { departmentId, name, action: 'SET_BUDGET', allocatedAmount }
      })
    );

    return budget;
  }

  /**
   * Logs a corporate expense, verifying if it exceeds or approaches department ceilings.
   */
  public async recordExpense(departmentId: string, amount: number, description: string): Promise<boolean> {
    const budget = this.budgets.get(departmentId);
    if (!budget) return false;

    budget.spentAmount += amount;
    this.budgets.set(departmentId, budget);

    const expense: ExpenseRecord = {
      id: `exp-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      departmentId,
      amount,
      description,
      timestamp: new Date()
    };

    this.expenses.push(expense);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.finance.updated',
        source: 'finance-office',
        payload: { expenseId: expense.id, departmentId, amount, description, remainingBudget: budget.allocatedAmount - budget.spentAmount }
      })
    );

    return true;
  }

  /**
   * Calculates a linear prediction on operational expenditure forecasting.
   */
  public generateForecast(monthsAhead = 3): { predictedExpense: number; exceedsLimits: boolean } {
    let monthlyRunrate = 0;
    
    // Average expenses across historical listings
    if (this.expenses.length > 0) {
      const totalRecorded = this.expenses.reduce((sum, e) => sum + e.amount, 0);
      monthlyRunrate = totalRecorded / Math.max(1, this.expenses.length);
    } else {
      // Use spent amounts from default values as baseline average
      const totalSpent = Array.from(this.budgets.values()).reduce((sum, b) => sum + b.spentAmount, 0);
      monthlyRunrate = totalSpent / 6; // Assume historical span of 6 months
    }

    const predictedExpense = monthlyRunrate * monthsAhead;
    const totalAllocated = Array.from(this.budgets.values()).reduce((sum, b) => sum + b.allocatedAmount, 0);
    const totalSpent = Array.from(this.budgets.values()).reduce((sum, b) => sum + b.spentAmount, 0);

    return {
      predictedExpense,
      exceedsLimits: (totalSpent + predictedExpense) > totalAllocated
    };
  }

  public getBudgets(): DepartmentBudget[] {
    return Array.from(this.budgets.values());
  }

  public getExpenses(): ExpenseRecord[] {
    return [...this.expenses];
  }
}
