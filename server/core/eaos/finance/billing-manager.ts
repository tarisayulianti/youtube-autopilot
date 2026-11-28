/**
 * @file billing-manager.ts
 * @description Enterprise Billing Manager for EAOS v2.
 * Administers customer billing accounts, recurring schedules, usage metering, and billing triggers.
 *
 * @architecture Enterprise Financial ERP Layer
 * @cohesion High - Focused on recurring cycles, usage billing metrics, and invoice generation dispatching.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type BillingFrequency = 'ONE_TIME' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';

export interface BillingAccount {
  id: string;
  customerId: string;
  billingEmail: string;
  currency: string;
  frequency: BillingFrequency;
  nextBillingDate: Date;
  active: boolean;
}

export class BillingManager {
  private static instance: BillingManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private billingAccounts: Map<string, BillingAccount> = new Map();

  private constructor() {
    this.seedDefaultAccounts();
  }

  public static getInstance(): BillingManager {
    if (!BillingManager.instance) {
      BillingManager.instance = new BillingManager();
    }
    return BillingManager.instance;
  }

  private seedDefaultAccounts(): void {
    this.billingAccounts.set('bill-cust-301', {
      id: 'bill-cust-301',
      customerId: 'cust-301',
      billingEmail: 'finance@globalcloudsystems.com',
      currency: 'USD',
      frequency: 'ANNUAL',
      nextBillingDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      active: true
    });
  }

  /**
   * Registers a customer billing profile.
   */
  public async createBillingAccount(customerId: string, billingEmail: string, frequency: BillingFrequency = 'MONTHLY'): Promise<BillingAccount> {
    const account: BillingAccount = {
      id: `bill-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      customerId,
      billingEmail,
      currency: 'USD',
      frequency,
      nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      active: true
    };

    this.billingAccounts.set(account.id, account);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.ledger.posted',
        source: 'billing-manager',
        payload: { action: 'BILLING_ACCOUNT_CREATED', billingAccountId: account.id, customerId }
      })
    );

    return account;
  }

  public getAccount(id: string): BillingAccount | null {
    return this.billingAccounts.get(id) || null;
  }

  public listAccounts(): BillingAccount[] {
    return Array.from(this.billingAccounts.values());
  }
}
