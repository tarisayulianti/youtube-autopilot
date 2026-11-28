/**
 * SPRINT C9.2 — Enterprise Billing & Subscription Platform
 * Subscription Engine - Lifecycle & Operations
 */

import { billingDb, Subscription, SubscriptionStatus, PlanTier, BillingCycle } from "./billing-db";
import { PlanEngine } from "./plan-engine";

export class SubscriptionEngine {
  public static getAllSubscriptions(orgId?: string): Subscription[] {
    return billingDb.getSubscriptions(orgId);
  }

  public static getSubscriptionById(id: string): Subscription | undefined {
    return billingDb.getSubscription(id);
  }

  public static createSubscription(params: {
    organizationId: string;
    tenantId: string;
    workspaceId?: string;
    planId: string;
    cycle?: BillingCycle;
    initialSeats?: number;
    trialDays?: number;
    metadata?: Record<string, any>;
  }): Subscription {
    const plan = PlanEngine.getPlanById(params.planId);
    if (!plan) {
      throw new Error(`Plan ${params.planId} not found`);
    }

    const now = new Date();
    const cycle = params.cycle || plan.cycle;
    let periodEndDays = 30;
    if (cycle === 'Yearly') periodEndDays = 365;
    if (cycle === 'Quarterly') periodEndDays = 90;

    const periodEnd = new Date(now.getTime() + periodEndDays * 86400000);
    let trialEnd: string | undefined;

    if (params.trialDays && params.trialDays > 0) {
      trialEnd = new Date(now.getTime() + params.trialDays * 86400000).toISOString();
    }

    const sub: Subscription = {
      id: `sub-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      organizationId: params.organizationId,
      tenantId: params.tenantId,
      workspaceId: params.workspaceId,
      planId: plan.id,
      planTier: plan.tier,
      cycle,
      status: trialEnd ? 'trialing' : 'active',
      currentPeriodStart: now.toISOString(),
      currentPeriodEnd: periodEnd.toISOString(),
      trialEnd,
      seats: {
        maxSeats: params.initialSeats || plan.limits.maxSeats,
        usedSeats: 0,
        assignments: []
      },
      autoRenew: true,
      cancelAtPeriodEnd: false,
      metadata: params.metadata || {},
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    };

    billingDb.saveSubscription(sub);
    billingDb.addLedger(sub.id, 'SUBSCRIPTION_CREATED', { orgId: sub.organizationId, planTier: sub.planTier });
    return sub;
  }

  public static updateStatus(subId: string, status: SubscriptionStatus, reason?: string): Subscription {
    const sub = billingDb.getSubscription(subId);
    if (!sub) throw new Error(`Subscription ${subId} not found`);

    sub.status = status;
    billingDb.saveSubscription(sub);
    billingDb.addLedger(subId, 'SUBSCRIPTION_STATUS_UPDATED', { status, reason });
    return sub;
  }

  public static activate(subId: string): Subscription {
    return this.updateStatus(subId, 'active', 'Manual activation');
  }

  public static suspend(subId: string, reason?: string): Subscription {
    return this.updateStatus(subId, 'suspended', reason || 'Policy or Non-payment suspension');
  }

  public static resume(subId: string): Subscription {
    return this.updateStatus(subId, 'active', 'Resumed from pause/suspension');
  }

  public static cancel(subId: string, immediate: boolean = false): Subscription {
    const sub = billingDb.getSubscription(subId);
    if (!sub) throw new Error(`Subscription ${subId} not found`);

    if (immediate) {
      sub.status = 'cancelled';
    } else {
      sub.cancelAtPeriodEnd = true;
    }
    billingDb.saveSubscription(sub);
    billingDb.addLedger(subId, 'SUBSCRIPTION_CANCELLED', { immediate, cancelAtPeriodEnd: sub.cancelAtPeriodEnd });
    return sub;
  }

  public static pause(subId: string): Subscription {
    return this.updateStatus(subId, 'paused', 'Customer requested pause');
  }

  public static renew(subId: string): Subscription {
    const sub = billingDb.getSubscription(subId);
    if (!sub) throw new Error(`Subscription ${subId} not found`);

    const now = new Date();
    let days = 30;
    if (sub.cycle === 'Yearly') days = 365;
    if (sub.cycle === 'Quarterly') days = 90;

    sub.currentPeriodStart = now.toISOString();
    sub.currentPeriodEnd = new Date(now.getTime() + days * 86400000).toISOString();
    sub.status = 'active';

    billingDb.saveSubscription(sub);
    billingDb.addLedger(subId, 'SUBSCRIPTION_RENEWED', { newPeriodEnd: sub.currentPeriodEnd });
    return sub;
  }

  public static upgrade(subId: string, newPlanId: string): Subscription {
    const sub = billingDb.getSubscription(subId);
    if (!sub) throw new Error(`Subscription ${subId} not found`);

    const plan = PlanEngine.getPlanById(newPlanId);
    if (!plan) throw new Error(`Plan ${newPlanId} not found`);

    sub.planId = plan.id;
    sub.planTier = plan.tier;
    sub.seats.maxSeats = Math.max(sub.seats.maxSeats, plan.limits.maxSeats);

    billingDb.saveSubscription(sub);
    billingDb.addLedger(subId, 'SUBSCRIPTION_UPGRADED', { newPlanTier: plan.tier });
    return sub;
  }

  public static downgrade(subId: string, newPlanId: string): Subscription {
    const sub = billingDb.getSubscription(subId);
    if (!sub) throw new Error(`Subscription ${subId} not found`);

    const plan = PlanEngine.getPlanById(newPlanId);
    if (!plan) throw new Error(`Plan ${newPlanId} not found`);

    sub.planId = plan.id;
    sub.planTier = plan.tier;

    billingDb.saveSubscription(sub);
    billingDb.addLedger(subId, 'SUBSCRIPTION_DOWNGRADED', { newPlanTier: plan.tier });
    return sub;
  }

  public static clone(subId: string, targetOrgId: string): Subscription {
    const source = billingDb.getSubscription(subId);
    if (!source) throw new Error(`Source subscription ${subId} not found`);

    return this.createSubscription({
      organizationId: targetOrgId,
      tenantId: source.tenantId,
      workspaceId: source.workspaceId,
      planId: source.planId,
      cycle: source.cycle,
      initialSeats: source.seats.maxSeats,
      metadata: { clonedFrom: subId }
    });
  }

  public static transfer(subId: string, targetOrgId: string): Subscription {
    const sub = billingDb.getSubscription(subId);
    if (!sub) throw new Error(`Subscription ${subId} not found`);

    const oldOrg = sub.organizationId;
    sub.organizationId = targetOrgId;

    billingDb.saveSubscription(sub);
    billingDb.addLedger(subId, 'SUBSCRIPTION_TRANSFERRED', { fromOrg: oldOrg, toOrg: targetOrgId });
    return sub;
  }

  // Seat Management
  public static assignSeat(subId: string, assignment: { userId: string; userEmail: string; role: string }): Subscription {
    const sub = billingDb.getSubscription(subId);
    if (!sub) throw new Error(`Subscription ${subId} not found`);

    if (sub.seats.usedSeats >= sub.seats.maxSeats) {
      throw new Error(`Seat limit reached (${sub.seats.maxSeats} seats)`);
    }

    const existingIndex = sub.seats.assignments.findIndex(a => a.userId === assignment.userId);
    if (existingIndex >= 0) {
      sub.seats.assignments[existingIndex] = { ...assignment, assignedAt: new Date().toISOString() };
    } else {
      sub.seats.assignments.push({ ...assignment, assignedAt: new Date().toISOString() });
      sub.seats.usedSeats += 1;
    }

    billingDb.saveSubscription(sub);
    billingDb.addLedger(subId, 'SEAT_ASSIGNED', { userId: assignment.userId, email: assignment.userEmail });
    return sub;
  }

  public static removeSeat(subId: string, userId: string): Subscription {
    const sub = billingDb.getSubscription(subId);
    if (!sub) throw new Error(`Subscription ${subId} not found`);

    const initialCount = sub.seats.assignments.length;
    sub.seats.assignments = sub.seats.assignments.filter(a => a.userId !== userId);

    if (sub.seats.assignments.length < initialCount) {
      sub.seats.usedSeats = Math.max(0, sub.seats.usedSeats - 1);
      billingDb.saveSubscription(sub);
      billingDb.addLedger(subId, 'SEAT_REMOVED', { userId });
    }

    return sub;
  }
}
