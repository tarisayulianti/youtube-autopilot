/**
 * SPRINT C9.2 — Enterprise Billing & Subscription Platform
 * Invoice Engine - Generation, Itemization & Status Lifecycle
 */

import { billingDb, Invoice, InvoiceStatus, InvoiceItem } from "./billing-db";

export class InvoiceEngine {
  public static getAllInvoices(orgId?: string): Invoice[] {
    return billingDb.getInvoices(orgId);
  }

  public static getInvoiceById(id: string): Invoice | undefined {
    return billingDb.getInvoice(id);
  }

  public static generateInvoice(params: {
    organizationId: string;
    subscriptionId: string;
    items: InvoiceItem[];
    dueDays?: number;
    issueImmediately?: boolean;
  }): Invoice {
    const count = billingDb.getInvoices().length + 1;
    const invNum = `INV-${new Date().getFullYear()}-${String(count).padStart(4, '0')}`;
    const now = new Date();
    const dueDate = new Date(now.getTime() + (params.dueDays || 30) * 86400000).toISOString();

    const totalUSD = params.items.reduce((sum, item) => sum + item.amountUSD * item.quantity, 0);

    const invoice: Invoice = {
      id: `inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      invoiceNumber: invNum,
      organizationId: params.organizationId,
      subscriptionId: params.subscriptionId,
      amountDueUSD: totalUSD,
      amountPaidUSD: 0,
      status: params.issueImmediately ? 'issued' : 'draft',
      items: params.items,
      dueDate,
      pdfUrl: `/api/invoices/pdf/INV-${Date.now()}`,
      createdAt: now.toISOString()
    };

    billingDb.saveInvoice(invoice);
    billingDb.addLedger(invoice.id, 'INVOICE_GENERATED', { invoiceNumber: invoice.invoiceNumber, totalUSD });
    return invoice;
  }

  public static updateStatus(invoiceId: string, status: InvoiceStatus, paidAmountUSD?: number): Invoice {
    const inv = billingDb.getInvoice(invoiceId);
    if (!inv) throw new Error(`Invoice ${invoiceId} not found`);

    inv.status = status;
    if (status === 'paid') {
      inv.amountPaidUSD = paidAmountUSD !== undefined ? paidAmountUSD : inv.amountDueUSD;
      inv.paidAt = new Date().toISOString();
    } else if (status === 'refunded') {
      inv.amountPaidUSD = 0;
    }

    billingDb.saveInvoice(inv);
    billingDb.addLedger(invoiceId, 'INVOICE_STATUS_UPDATED', { status, amountPaidUSD: inv.amountPaidUSD });
    return inv;
  }
}
