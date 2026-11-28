/**
 * @file subscription-manager.ts
 * @description Enterprise Subscription Manager for EAOS v2.
 * Administers customer subscription tiers (FREE, TRIAL, MONTHLY, QUARTERLY, YEARLY, ENTERPRISE, CUSTOM) and lifecycles.
 *
 * @architecture Enterprise Financial ERP Layer
 * @cohesion High - Focused on recurring subscription contracts, upgrades, downgrades, renewals, and cancellations.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type SubscriptionTier = 'FREE' | 'TRIAL' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'ENTERPRISE' | 'CUSTOM';
export type SubscriptionStatus = 'ACTIVE' | 'TRIALING' | 'PAST_DUE' | 'CANCELLED' | 'EXPIRED';

export interface SubscriptionContract {
  id: string;
  customerId: string;
  tier: SubscriptionTier;
  amount: number;
  status: SubscriptionStatus;
  startDate: Date;
  currentPeriodEnd: Date;
  autoRenew: boolean;
}

export class SubscriptionManager {
  private static instance: SubscriptionManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private subscriptions: Map<string, SubscriptionContract> = new Map();

  private constructor() {
    this.seedDefaultSubscriptions();
  }

  public static getInstance(): SubscriptionManager {
    if (!SubscriptionManager.instance) {
      SubscriptionManager.instance = new SubscriptionManager();
    }
    return SubscriptionManager.instance;
  }

  private seedDefaultSubscriptions(): void {
    this.subscriptions.set('sub-cust-301', {
      id: 'sub-cust-301',
      customerId: 'cust-301',
      tier: 'ENTERPRISE',
      amount: 150000,
      status: 'ACTIVE',
      startDate: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000),
      currentPeriodEnd: new Date(Date.now() + 185 * 24 * 60 * 60 * 1000),
      autoRenew: true
    });
  }

  /**
   * Registers or upgrades a customer subscription.
   */
  public async createSubscription(
    customerId: string,
    tier: SubscriptionTier,
    amount: number,
    durationDays = 365
  ): Promise<SubscriptionContract> {
    const sub: SubscriptionContract = {
      id: `sub-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      customerId,
      tier,
      amount,
      status: 'ACTIVE',
      startDate: new Date(),
      currentPeriodEnd: new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000),
      autoRenew: true
    };

    this.subscriptions.set(sub.id, sub);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.subscription.renewed',
        source: 'subscription-manager',
        payload: { subscriptionId: sub.id, customerId, tier, amount }
      })
    );

    return sub;
  }

  /**
   * Cancels a customer subscription contract.
   */
  public async cancelSubscription(id: string): Promise<boolean> {
    const sub = this.subscriptions.get(id);
    if (!sub) return false;

    sub.status = 'CANCELLED';
    sub.autoRenew = false;
    this.subscriptions.set(id, sub);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.subscription.cancelled',
        source: 'subscription-manager',
        payload: { subscriptionId: id, customerId: sub.customerId }
      })
    );

    return true;
  }

  public getSubscription(id: string): SubscriptionContract | null {
    return this.subscriptions.get(id) || null;
  }

  public listSubscriptions(): SubscriptionContract[] {
    return Array.from(this.subscriptions.values());
  }
}
