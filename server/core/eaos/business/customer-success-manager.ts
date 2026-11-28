/**
 * @file customer-success-manager.ts
 * @description Enterprise Customer Success Manager for EAOS v2.
 * Oversees customer lifecycle progression, client onboarding, support health tracking, satisfaction metrics (NPS/CSAT), and renewal readiness.
 *
 * @architecture Enterprise Business Operating Layer
 * @cohesion High - Focused on customer retention, health scores, onboarding milestones, and renewals.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type HealthScore = 'EXCELLENT' | 'STABLE' | 'AT_RISK' | 'CRITICAL';

export interface CustomerProfile {
  id: string;
  clientName: string;
  onboarded: boolean;
  healthScore: HealthScore;
  csatScore: number; // 0 to 10
  renewalDate: Date;
  activeTicketsCount: number;
}

export class CustomerSuccessManager {
  private static instance: CustomerSuccessManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private customers: Map<string, CustomerProfile> = new Map();

  private constructor() {
    this.seedDefaultCustomers();
  }

  public static getInstance(): CustomerSuccessManager {
    if (!CustomerSuccessManager.instance) {
      CustomerSuccessManager.instance = new CustomerSuccessManager();
    }
    return CustomerSuccessManager.instance;
  }

  private seedDefaultCustomers(): void {
    this.customers.set('cust-301', {
      id: 'cust-301',
      clientName: 'Global Cloud Systems Inc.',
      onboarded: true,
      healthScore: 'EXCELLENT',
      csatScore: 9.8,
      renewalDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      activeTicketsCount: 0
    });
  }

  /**
   * Registers a customer and completes onboarding process.
   */
  public async onboardCustomer(clientName: string, renewalDaysAhead = 365): Promise<CustomerProfile> {
    const customer: CustomerProfile = {
      id: `cust-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      clientName,
      onboarded: true,
      healthScore: 'EXCELLENT',
      csatScore: 10.0,
      renewalDate: new Date(Date.now() + renewalDaysAhead * 24 * 60 * 60 * 1000),
      activeTicketsCount: 0
    };

    this.customers.set(customer.id, customer);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'customer.onboarded',
        source: 'customer-success-manager',
        payload: { customerId: customer.id, clientName: customer.clientName }
      })
    );

    return customer;
  }

  /**
   * Updates customer account health score.
   */
  public async updateHealthScore(customerId: string, healthScore: HealthScore, csatScore?: number): Promise<boolean> {
    const customer = this.customers.get(customerId);
    if (!customer) return false;

    customer.healthScore = healthScore;
    if (csatScore !== undefined) customer.csatScore = csatScore;
    this.customers.set(customerId, customer);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'customer.health.changed',
        source: 'customer-success-manager',
        payload: { customerId, clientName: customer.clientName, healthScore, csatScore: customer.csatScore }
      })
    );

    return true;
  }

  public getCustomer(id: string): CustomerProfile | null {
    return this.customers.get(id) || null;
  }

  public listCustomers(): CustomerProfile[] {
    return Array.from(this.customers.values());
  }
}
