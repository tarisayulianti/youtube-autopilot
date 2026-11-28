/**
 * @file chart-of-accounts.ts
 * @description Enterprise Chart of Accounts Manager for EAOS v2.
 * Administers financial account classifications (Assets, Liabilities, Equity, Revenue, Expense, Cost, Investment, Tax, Payroll).
 *
 * @architecture Enterprise Financial ERP Layer
 * @cohesion High - Focused on financial account structure, types, hierarchy, and active account registries.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type AccountCategory =
  | 'ASSET'
  | 'LIABILITY'
  | 'EQUITY'
  | 'REVENUE'
  | 'EXPENSE'
  | 'COST'
  | 'INVESTMENT'
  | 'TAX'
  | 'PAYROLL';

export interface Account {
  code: string; // Unique ledger code, e.g., '1000', '2000'
  name: string;
  category: AccountCategory;
  currency: string;
  active: boolean;
  parentCode?: string;
}

export class ChartOfAccounts {
  private static instance: ChartOfAccounts;
  private eventDispatcher = EventDispatcher.getInstance();
  private accounts: Map<string, Account> = new Map();

  private constructor() {
    this.seedDefaultAccounts();
  }

  public static getInstance(): ChartOfAccounts {
    if (!ChartOfAccounts.instance) {
      ChartOfAccounts.instance = new ChartOfAccounts();
    }
    return ChartOfAccounts.instance;
  }

  private seedDefaultAccounts(): void {
    const defaults: Account[] = [
      { code: '1010', name: 'Cash and Cash Equivalents', category: 'ASSET', currency: 'USD', active: true },
      { code: '1100', name: 'Accounts Receivable', category: 'ASSET', currency: 'USD', active: true },
      { code: '2000', name: 'Accounts Payable', category: 'LIABILITY', currency: 'USD', active: true },
      { code: '2100', name: 'Tax Payable', category: 'TAX', currency: 'USD', active: true },
      { code: '2200', name: 'Payroll Liabilities', category: 'PAYROLL', currency: 'USD', active: true },
      { code: '3000', name: 'Owners Equity', category: 'EQUITY', currency: 'USD', active: true },
      { code: '4000', name: 'SaaS Subscription Revenue', category: 'REVENUE', currency: 'USD', active: true },
      { code: '5000', name: 'Cost of Goods Sold / Cloud Infra', category: 'COST', currency: 'USD', active: true },
      { code: '6000', name: 'Operating Expenses', category: 'EXPENSE', currency: 'USD', active: true },
      { code: '7000', name: 'R&D / Strategic Investment', category: 'INVESTMENT', currency: 'USD', active: true }
    ];

    for (const acc of defaults) {
      this.accounts.set(acc.code, acc);
    }
  }

  /**
   * Registers a new account in the Chart of Accounts.
   */
  public async addAccount(acc: Account): Promise<Account> {
    this.accounts.set(acc.code, acc);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.ledger.posted',
        source: 'chart-of-accounts',
        payload: { action: 'ACCOUNT_CREATED', code: acc.code, name: acc.name, category: acc.category }
      })
    );

    return acc;
  }

  public getAccount(code: string): Account | null {
    return this.accounts.get(code) || null;
  }

  public listAccounts(): Account[] {
    return Array.from(this.accounts.values());
  }
}
