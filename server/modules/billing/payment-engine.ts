/**
 * SPRINT C9.2 — Enterprise Billing & Subscription Platform
 * Payment Engine - Gateway Architecture & Placeholder Operations
 */

import { billingDb, PaymentTransaction, PaymentMethodType } from "./billing-db";
import { InvoiceEngine } from "./invoice-engine";

export class PaymentEngine {
  public static getAllPayments(orgId?: string): PaymentTransaction[] {
    return billingDb.getPayments(orgId);
  }

  public static recordPayment(params: {
    invoiceId: string;
    organizationId: string;
    amountUSD: number;
    paymentMethod: PaymentMethodType;
    transactionReference?: string;
    metadata?: Record<string, any>;
  }): PaymentTransaction {
    const inv = InvoiceEngine.getInvoiceById(params.invoiceId);
    if (!inv) throw new Error(`Invoice ${params.invoiceId} not found`);

    const txRef = params.transactionReference || `TX-${params.paymentMethod.toUpperCase()}-${Date.now()}`;

    const payment: PaymentTransaction = {
      id: `pay-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      invoiceId: params.invoiceId,
      organizationId: params.organizationId,
      amountUSD: params.amountUSD,
      paymentMethod: params.paymentMethod,
      status: 'succeeded',
      transactionReference: txRef,
      metadata: params.metadata || { note: 'Placeholder architecture execution' },
      timestamp: new Date().toISOString()
    };

    billingDb.addPayment(payment);
    billingDb.addLedger(payment.id, 'PAYMENT_RECORDED', { invoiceId: payment.invoiceId, method: payment.paymentMethod, amountUSD: payment.amountUSD });

    // Mark invoice paid if fully covered
    if (params.amountUSD >= inv.amountDueUSD) {
      InvoiceEngine.updateStatus(params.invoiceId, 'paid', params.amountUSD);
    }

    return payment;
  }
}
