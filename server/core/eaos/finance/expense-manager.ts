/**
 * @file expense-manager.ts
 * @description Enterprise Expense Manager for EAOS v2.
 * Administers corporate expense claims, vendor bills, travel expenses, operational costs, CapEx, and approval workflows.
 *
 * @architecture Enterprise Financial ERP Layer
 * @cohesion High - Focused on expense submissions, approval lifecycles, cost center linkage, and disbursement tracking.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type ExpenseCategory = 'CLAIMS' | 'VENDOR_BILL' | 'TRAVEL' | 'OPERATIONAL' | 'CAPEX';
export type ExpenseStatus = 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'DISBURSED';

export interface ExpenseRecord {
  id: string;
  title: string;
  category: ExpenseCategory;
  costCenterId: string;
  amount: number;
  currency: string;
  submittedBy: string;
  status: ExpenseStatus;
  approvedBy?: string;
  createdAt: Date;
}

export class ExpenseManager {
  private static instance: ExpenseManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private expenses: Map<string, ExpenseRecord> = new Map();

  private constructor() {}

  public static getInstance(): ExpenseManager {
    if (!ExpenseManager.instance) {
      ExpenseManager.instance = new ExpenseManager();
    }
    return ExpenseManager.instance;
  }

  /**
   * Submits a new expense claim or vendor bill.
   */
  public async submitExpense(
    title: string,
    category: ExpenseCategory,
    costCenterId: string,
    amount: number,
    submittedBy: string
  ): Promise<ExpenseRecord> {
    const record: ExpenseRecord = {
      id: `exp-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      title,
      category,
      costCenterId,
      amount,
      currency: 'USD',
      submittedBy,
      status: 'SUBMITTED',
      createdAt: new Date()
    };

    this.expenses.set(record.id, record);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.expense.created',
        source: 'expense-manager',
        payload: { expenseId: record.id, title, category, amount, submittedBy }
      })
    );

    return record;
  }

  /**
   * Approves or rejects an expense claim.
   */
  public async approveExpense(expenseId: string, approved: boolean, approver: string): Promise<ExpenseRecord | null> {
    const record = this.expenses.get(expenseId);
    if (!record) return null;

    record.status = approved ? 'APPROVED' : 'REJECTED';
    record.approvedBy = approver;
    this.expenses.set(expenseId, record);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.expense.created',
        source: 'expense-manager',
        payload: { action: 'EXPENSE_REVIEWED', expenseId, status: record.status, approver }
      })
    );

    return record;
  }

  public getExpense(id: string): ExpenseRecord | null {
    return this.expenses.get(id) || null;
  }

  public listExpenses(): ExpenseRecord[] {
    return Array.from(this.expenses.values());
  }
}
