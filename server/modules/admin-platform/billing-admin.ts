/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * Billing Administration Module
 */

import { billingDb, Invoice } from "../billing/billing-db";
import { adminDb } from "./admin-db";

export class BillingAdminEngine {
  public static getAllInvoices(): Invoice[] {
    return billingDb.getInvoices();
  }

  public static issueManualInvoice(params: {
    organizationId: string;
    amount: number;
    description: string;
  }): Invoice {
    const inv: Invoice = {
      id: `inv-manual-${Date.now()}`,
      invoiceNumber: `INV-MANUAL-${Math.floor(100000 + Math.random() * 900000)}`,
      subscriptionId: 'sub-enterprise-01',
      organizationId: params.organizationId,
      amountDueUSD: params.amount,
      amountPaidUSD: params.amount,
      status: 'issued',
      dueDate: new Date(Date.now() + 30 * 86400000).toISOString(),
      createdAt: new Date().toISOString(),
      items: [
        {
          description: params.description,
          quantity: 1,
          amountUSD: params.amount
        }
      ]
    };

    billingDb.saveInvoice(inv);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'MANUAL_INVOICE_ISSUED', 'billing', inv.id, { amount: inv.amountDueUSD, orgId: inv.organizationId });
    return inv;
  }

  public static overrideSubscriptionPlan(subId: string, newPlanId: string): { success: boolean; subId: string; newPlanId: string } {
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'SUBSCRIPTION_OVERRIDE', 'billing', subId, { newPlanId });
    return { success: true, subId, newPlanId };
  }

  public static extendTrial(subId: string, days: number): { success: boolean; subId: string; extraDays: number } {
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'TRIAL_EXTENDED', 'billing', subId, { extraDays: days });
    return { success: true, subId, extraDays: days };
  }

  public static processRefund(invoiceId: string, amount: number): { success: boolean; invoiceId: string; amount: number; refundId: string } {
    const refundId = `ref-${Date.now()}`;
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'REFUND_PROCESSED', 'billing', invoiceId, { amount, refundId });
    return { success: true, invoiceId, amount, refundId };
  }
}
