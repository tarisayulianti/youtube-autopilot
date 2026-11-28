/**
 * SPRINT C9.2 — Enterprise Billing & Subscription Platform
 * Renewal Engine - Subscriptions Renewals & Billing Cycle Checks
 */

import { billingDb } from "./billing-db";
import { SubscriptionEngine } from "./subscription-engine";
import { InvoiceEngine } from "./invoice-engine";
import { PlanEngine } from "./plan-engine";

export class RenewalEngine {
  public static processUpcomingRenewals(): { processed: number; renewed: number; invoicesGenerated: number } {
    const subs = SubscriptionEngine.getAllSubscriptions();
    const now = new Date();
    let processed = 0;
    let renewed = 0;
    let invoicesGenerated = 0;

    for (const sub of subs) {
      if (sub.status !== 'active') continue;
      processed++;

      const periodEnd = new Date(sub.currentPeriodEnd);
      const diffMs = periodEnd.getTime() - now.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);

      // Auto-renew if within 2 days of end and autoRenew is enabled
      if (diffDays <= 2 && sub.autoRenew && !sub.cancelAtPeriodEnd) {
        const plan = PlanEngine.getPlanById(sub.planId);
        const price = plan ? plan.priceUSD : 299;

        // Generate renewal invoice
        InvoiceEngine.generateInvoice({
          organizationId: sub.organizationId,
          subscriptionId: sub.id,
          items: [{ description: `Subscription Renewal - ${sub.planTier} (${sub.cycle})`, amountUSD: price, quantity: 1 }],
          issueImmediately: true
        });
        invoicesGenerated++;

        // Perform renewal
        SubscriptionEngine.renew(sub.id);
        renewed++;
      } else if (diffDays <= 0 && sub.cancelAtPeriodEnd) {
        SubscriptionEngine.updateStatus(sub.id, 'expired', 'Subscription ended at period end');
      }
    }

    return { processed, renewed, invoicesGenerated };
  }
}
