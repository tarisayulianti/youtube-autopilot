/**
 * @file invoice-manager.ts
 * @description Enterprise Invoice Manager for EAOS v2.
 * Administers customer invoices across full lifecycle states: DRAFT, ISSUED, SENT, PAID, OVERDUE, CANCELLED, REFUNDED.
 *
 * @architecture Enterprise Financial ERP Layer
 * @cohesion High - Focused on invoice calculations, issuance, line items, credit/debit notes, and state transitions.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED' | 'REFUNDED';

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  taxAmount: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  items: InvoiceItem[];
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  currency: string;
  status: InvoiceStatus;
  issuedAt: Date;
  dueDate: Date;
  paidAt?: Date;
}

export class InvoiceManager {
  private static instance: InvoiceManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private invoices: Map<string, Invoice> = new Map();

  private constructor() {
    this.seedDefaultInvoices();
  }

  public static getInstance(): InvoiceManager {
    if (!InvoiceManager.instance) {
      InvoiceManager.instance = new InvoiceManager();
    }
    return InvoiceManager.instance;
  }

  private seedDefaultInvoices(): void {
    this.invoices.set('inv-2026-001', {
      id: 'inv-2026-001',
      invoiceNumber: 'INV-2026-001',
      customerId: 'cust-301',
      items: [
        { description: 'EAOS v2 Enterprise License Annual', quantity: 1, unitPrice: 150000, taxAmount: 15000, total: 165000 }
      ],
      subtotal: 150000,
      taxTotal: 15000,
      grandTotal: 165000,
      currency: 'USD',
      status: 'PAID',
      issuedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      dueDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      paidAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000)
    });
  }

  /**
   * Generates a new draft invoice.
   */
  public async createInvoice(customerId: string, rawItems: Array<{ description: string; quantity: number; unitPrice: number; taxRatePct?: number }>): Promise<Invoice> {
    const items: InvoiceItem[] = rawItems.map(item => {
      const lineSubtotal = item.quantity * item.unitPrice;
      const taxRate = item.taxRatePct || 0;
      const taxAmount = (lineSubtotal * taxRate) / 100;
      return {
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxAmount,
        total: lineSubtotal + taxAmount
      };
    });

    const subtotal = items.reduce((sum, i) => sum + (i.quantity * i.unitPrice), 0);
    const taxTotal = items.reduce((sum, i) => sum + i.taxAmount, 0);
    const grandTotal = subtotal + taxTotal;

    const invoice: Invoice = {
      id: `inv-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      invoiceNumber: `INV-2026-${Math.floor(100 + Math.random() * 900)}`,
      customerId,
      items,
      subtotal,
      taxTotal,
      grandTotal,
      currency: 'USD',
      status: 'DRAFT',
      issuedAt: new Date(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    };

    this.invoices.set(invoice.id, invoice);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.invoice.created',
        source: 'invoice-manager',
        payload: { invoiceId: invoice.id, invoiceNumber: invoice.invoiceNumber, customerId, grandTotal }
      })
    );

    return invoice;
  }

  /**
   * Marks an invoice as paid.
   */
  public async markAsPaid(id: string): Promise<boolean> {
    const inv = this.invoices.get(id);
    if (!inv) return false;

    inv.status = 'PAID';
    inv.paidAt = new Date();
    this.invoices.set(id, inv);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.invoice.paid',
        source: 'invoice-manager',
        payload: { invoiceId: id, invoiceNumber: inv.invoiceNumber, amount: inv.grandTotal }
      })
    );

    return true;
  }

  public getInvoice(id: string): Invoice | null {
    return this.invoices.get(id) || null;
  }

  public listInvoices(): Invoice[] {
    return Array.from(this.invoices.values());
  }
}
